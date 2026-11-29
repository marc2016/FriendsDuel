package de.friendsduel.connection;

import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.round.RoundTypes;
import java.io.IOException;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.SessionLimitExceededException;
import tools.jackson.databind.json.JsonMapper;

@Component
class Participants {

  private final JsonMapper json;
  private final RoundTypes roundTypes;
  private final Clock clock;
  private final SeatKeyStore seatKeyStore;
  private final RoomRegistry rooms;
  private static final int SEND_TIME_LIMIT_MILLIS = 10_000;
  private static final int SEND_BUFFER_LIMIT_BYTES = 512 * 1024;

  private final Map<WebSocketSession, Seat> seats = new ConcurrentHashMap<>();
  private final Map<String, Seat> seatsBySessionKey = new ConcurrentHashMap<>();
  private final Map<WebSocketSession, String> roomCodesOfSpectators = new ConcurrentHashMap<>();
  private final Map<WebSocketSession, WebSocketSession> writers = new ConcurrentHashMap<>();
  private final Map<String, String> roomCodesBySessionKeyOfRemovedPlayer =
      new ConcurrentHashMap<>();
  private final Set<WebSocketSession> siteAdmins = ConcurrentHashMap.newKeySet();

  Participants(
      JsonMapper json,
      RoundTypes roundTypes,
      Clock clock,
      SeatKeyStore seatKeyStore,
      RoomRegistry rooms) {
    this.json = json;
    this.roundTypes = roundTypes;
    this.clock = clock;
    this.seatKeyStore = seatKeyStore;
    this.rooms = rooms;
    for (SeatKey saved : seatKeyStore.all()) {
      if (saved.ofRemovedPlayer()) {
        roomCodesBySessionKeyOfRemovedPlayer.put(saved.sessionKey(), saved.roomCode());
      } else {
        seatsBySessionKey.put(saved.sessionKey(), new Seat(saved.roomCode(), saved.nickname()));
      }
    }
  }

  String seatWithNewSessionKey(WebSocketSession session, Seat seat) {
    String sessionKey = UUID.randomUUID().toString();
    seatsBySessionKey.put(sessionKey, seat);
    seatKeyStore.save(new SeatKey(sessionKey, seat.roomCode(), seat.nickname(), false));
    moveSeatTo(session, seat);
    return sessionKey;
  }

  Optional<Seat> seatHeldWith(String sessionKey) {
    return Optional.ofNullable(sessionKey).map(seatsBySessionKey::get);
  }

  boolean forgetRemovalOfPlayerWith(String sessionKey) {
    if (sessionKey == null || roomCodesBySessionKeyOfRemovedPlayer.remove(sessionKey) == null) {
      return false;
    }
    seatKeyStore.delete(sessionKey);
    return true;
  }

  void moveSeatTo(WebSocketSession session, Seat seat) {
    seats.values().removeIf(seat::equals);
    seats.put(session, seat);
  }

  Optional<Seat> seatIfAny(WebSocketSession session) {
    return Optional.ofNullable(seats.get(session));
  }

  Seat seatOf(WebSocketSession session) {
    return seatIfAny(session)
        .orElseThrow(() ->
            new RejectionException(
                roomCodesOfSpectators.containsKey(session)
                    ? "Als Zuschauer kannst du nicht mitspielen."
                    : "Du bist in keinem Raum."));
  }

  void requireInNoRoom(WebSocketSession session) {
    if (seats.containsKey(session) || roomCodesOfSpectators.containsKey(session)) {
      throw new RejectionException("Du bist bereits in einem Raum.");
    }
  }

  void surrenderSeatAndSessionKeyOf(WebSocketSession session) {
    Seat seat = seats.remove(session);
    if (seat != null) {
      sessionKeysOf(seat).forEach(this::forgetSessionKey);
    }
  }

  // A removed player who is away is told about the removal once the browser returns with its key.
  Optional<WebSocketSession> surrenderSeatOfRemovedPlayer(Seat seat) {
    Optional<WebSocketSession> holder =
        seats.entrySet().stream()
            .filter(entry -> entry.getValue().equals(seat))
            .map(Map.Entry::getKey)
            .findFirst();
    holder.ifPresent(seats::remove);
    for (String sessionKey : sessionKeysOf(seat)) {
      forgetSessionKey(sessionKey);
      if (holder.isEmpty()) {
        roomCodesBySessionKeyOfRemovedPlayer.put(sessionKey, seat.roomCode());
        seatKeyStore.save(new SeatKey(sessionKey, seat.roomCode(), seat.nickname(), true));
      }
    }
    return holder;
  }

  private List<String> sessionKeysOf(Seat seat) {
    return seatsBySessionKey.entrySet().stream()
        .filter(entry -> entry.getValue().equals(seat))
        .map(Map.Entry::getKey)
        .toList();
  }

  private void forgetSessionKey(String sessionKey) {
    seatsBySessionKey.remove(sessionKey);
    seatKeyStore.delete(sessionKey);
  }

  boolean vacateSeatStillHeldBy(WebSocketSession session) {
    return seats.remove(session) != null;
  }

  void watch(WebSocketSession session, Room room) {
    roomCodesOfSpectators.put(session, room.code());
    reply(session, RoomProjection.spectatorViewFor(room, roundTypes, clock.instant()));
  }

  void forgetRoom(String roomCode, ServerMessage farewell) {
    seatsBySessionKey.values().removeIf(seat -> seat.roomCode().equals(roomCode));
    roomCodesBySessionKeyOfRemovedPlayer.values().removeIf(roomCode::equals);
    seatKeyStore.deleteKeysOfRoom(roomCode);
    seats.forEach((session, seat) -> {
      if (seat.roomCode().equals(roomCode)) {
        seats.remove(session);
        reply(session, farewell);
      }
    });
    roomCodesOfSpectators.forEach((session, watchedCode) -> {
      if (watchedCode.equals(roomCode)) {
        stopWatching(session);
        reply(session, farewell);
      }
    });
    showOverviewToSiteAdmins();
  }

  void admitSiteAdmin(WebSocketSession session) {
    siteAdmins.add(session);
    showOverviewToSiteAdmins();
  }

  void requireSiteAdmin(WebSocketSession session) {
    if (!siteAdmins.contains(session)) {
      throw new RejectionException("Das darf nur der Hauptadmin.");
    }
  }

  void dismissSiteAdmin(WebSocketSession session) {
    siteAdmins.remove(session);
  }

  // Taking the overview and delivering it under one lock keeps an older overview from arriving
  // after a newer one when rooms change at the same time.
  private void showOverviewToSiteAdmins() {
    synchronized (siteAdmins) {
      ServerMessage overview = RoomProjection.overviewOf(rooms.all());
      siteAdmins.forEach(session -> reply(session, overview));
    }
  }

  void stopWatching(WebSocketSession session) {
    roomCodesOfSpectators.remove(session);
  }

  // Closing a connection makes the server report it as closed at once, which shows the room with
  // that player absent. Unwritable connections are therefore closed only after everyone was shown
  // this room, or the others would be shown it after the newer one.
  void showToEveryoneIn(Room room) {
    Instant now = clock.instant();
    deliverToEveryoneIn(
        room,
        seat -> Stream.of(RoomProjection.viewFor(room, seat.nickname(), roundTypes, now)),
        List.of(RoomProjection.spectatorViewFor(room, roundTypes, now)));
    showOverviewToSiteAdmins();
  }

  // Effects follow the view they belong to, and each participant gets only those it may know.
  void tellEveryoneIn(Room room, List<MatchEffect> effects) {
    deliverToEveryoneIn(
        room,
        seat ->
            effects.stream()
                .flatMap(
                    effect -> RoomProjection.effectFor(effect, room, seat.nickname()).stream()),
        effects.stream()
            .flatMap(effect -> RoomProjection.spectatorEffectFor(effect).stream())
            .toList());
  }

  private void deliverToEveryoneIn(
      Room room,
      Function<Seat, Stream<ServerMessage>> messagesForPlayer,
      List<ServerMessage> messagesForSpectators) {
    var unwritable = new ArrayList<WebSocketSession>();
    seats.forEach((session, seat) -> {
      if (seat.roomCode().equals(room.code())
          && !messagesForPlayer.apply(seat).allMatch(message -> delivered(session, message))) {
        unwritable.add(session);
      }
    });
    roomCodesOfSpectators.forEach((session, roomCode) -> {
      if (roomCode.equals(room.code())
          && !messagesForSpectators.stream().allMatch(message -> delivered(session, message))) {
        unwritable.add(session);
      }
    });
    unwritable.forEach(Participants::closeQuietly);
  }

  // For what a participant must know before the view of the room, like a new session key. A
  // connection that cannot take it is closed only afterwards, for the reason given above.
  void tellThenShowToEveryoneIn(WebSocketSession session, ServerMessage message, Room room) {
    boolean told = delivered(session, message);
    showToEveryoneIn(room);
    if (!told) {
      closeQuietly(session);
    }
  }

  void reply(WebSocketSession session, ServerMessage message) {
    if (!delivered(session, message)) {
      closeQuietly(session);
    }
  }

  // A connection can break at any moment. That must not keep the remaining participants from
  // getting their view, nor fail the action of the player who caused it. Writing to a connection
  // that is closing is reported as an illegal state, sometimes while it still claims to be open;
  // one that stopped taking messages, like a phone with a locked screen, as an exceeded limit.
  private boolean delivered(WebSocketSession session, ServerMessage message) {
    try {
      send(session, message);
      return true;
    } catch (IOException
        | IllegalStateException
        | SessionLimitExceededException cannotBeWrittenTo) {
      return false;
    }
  }

  private static void closeQuietly(WebSocketSession session) {
    try {
      session.close(CloseStatus.SERVER_ERROR);
    } catch (IOException alreadyGone) {
      // Nothing is left to close.
    }
  }

  private void send(WebSocketSession session, ServerMessage message) throws IOException {
    writers
        .computeIfAbsent(
            session,
            connection ->
                new ConcurrentWebSocketSessionDecorator(
                    connection, SEND_TIME_LIMIT_MILLIS, SEND_BUFFER_LIMIT_BYTES))
        .sendMessage(new TextMessage(json.writeValueAsString(message)));
  }

  void discardWriterOf(WebSocketSession session) {
    writers.remove(session);
  }
}

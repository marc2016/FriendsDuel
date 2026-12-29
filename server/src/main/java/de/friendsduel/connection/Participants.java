package de.friendsduel.connection;

import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.RoundTypeView;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.protocol.SpectatorCount;
import de.friendsduel.room.Director;
import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.signin.KeyHash;
import java.io.IOException;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.BiFunction;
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
  private static final int SEND_TIME_LIMIT_MILLIS = 10_000;
  private static final int SEND_BUFFER_LIMIT_BYTES = 512 * 1024;

  private final Map<WebSocketSession, Seat> seats = new ConcurrentHashMap<>();
  private final Map<String, Seat> seatsBySessionKeyHash = new ConcurrentHashMap<>();
  private final Map<WebSocketSession, String> roomCodesOfSpectators = new ConcurrentHashMap<>();
  private final Map<WebSocketSession, WebSocketSession> writers = new ConcurrentHashMap<>();
  // The last view of the room each connection got, without the server time.
  private final Map<WebSocketSession, RoomView> lastShown = new ConcurrentHashMap<>();
  // How many devices watching each player was told of last; none if there never were any.
  private final Map<WebSocketSession, Integer> spectatorsTold = new ConcurrentHashMap<>();
  private final Map<String, String> roomCodesByKeyHashOfRemovedPlayer = new ConcurrentHashMap<>();

  Participants(JsonMapper json, RoundTypes roundTypes, Clock clock, SeatKeyStore seatKeyStore) {
    this.json = json;
    this.roundTypes = roundTypes;
    this.clock = clock;
    this.seatKeyStore = seatKeyStore;
    for (SeatKey saved : seatKeyStore.all()) {
      if (saved.ofRemovedPlayer()) {
        roomCodesByKeyHashOfRemovedPlayer.put(saved.sessionKeyHash(), saved.roomCode());
      } else {
        seatsBySessionKeyHash.put(
            saved.sessionKeyHash(), new Seat(saved.roomCode(), saved.nickname()));
      }
    }
  }

  String seatWithNewSessionKey(WebSocketSession session, Seat seat) {
    String sessionKey = UUID.randomUUID().toString();
    String hash = KeyHash.of(sessionKey);
    seatsBySessionKeyHash.put(hash, seat);
    seatKeyStore.save(new SeatKey(hash, seat.roomCode(), seat.nickname(), false));
    moveSeatTo(session, seat);
    return sessionKey;
  }

  Optional<Seat> seatHeldWith(String sessionKey) {
    return Optional.ofNullable(sessionKey).map(KeyHash::of).map(seatsBySessionKeyHash::get);
  }

  boolean forgetRemovalOfPlayerWith(String sessionKey) {
    if (sessionKey == null) {
      return false;
    }
    String hash = KeyHash.of(sessionKey);
    if (roomCodesByKeyHashOfRemovedPlayer.remove(hash) == null) {
      return false;
    }
    seatKeyStore.delete(hash);
    return true;
  }

  void moveSeatTo(WebSocketSession session, Seat seat) {
    seats.values().removeIf(seat::equals);
    seats.put(session, seat);
    spectatorsTold.remove(session);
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
      keyHashesOf(seat).forEach(this::forgetKey);
    }
  }

  /** The device keeps its place and its key under another nickname. */
  void renameSeat(Seat seat, Nickname nickname) {
    var renamed = new Seat(seat.roomCode(), nickname);
    for (String keyHash : keyHashesOf(seat)) {
      seatsBySessionKeyHash.put(keyHash, renamed);
      seatKeyStore.save(new SeatKey(keyHash, seat.roomCode(), nickname, false));
    }
    seats.replaceAll((session, held) -> held.equals(seat) ? renamed : held);
  }

  Optional<WebSocketSession> withdrawSeat(Seat seat) {
    Optional<WebSocketSession> holder = holderOf(seat);
    holder.ifPresent(seats::remove);
    keyHashesOf(seat).forEach(this::forgetKey);
    return holder;
  }

  // A removed player who is away is told about the removal once the browser returns with its key.
  Optional<WebSocketSession> surrenderSeatOfRemovedPlayer(Seat seat) {
    Optional<WebSocketSession> holder = holderOf(seat);
    holder.ifPresent(seats::remove);
    for (String keyHash : keyHashesOf(seat)) {
      forgetKey(keyHash);
      if (holder.isEmpty()) {
        roomCodesByKeyHashOfRemovedPlayer.put(keyHash, seat.roomCode());
        seatKeyStore.save(new SeatKey(keyHash, seat.roomCode(), seat.nickname(), true));
      }
    }
    return holder;
  }

  private Optional<WebSocketSession> holderOf(Seat seat) {
    return seats.entrySet().stream()
        .filter(entry -> entry.getValue().equals(seat))
        .map(Map.Entry::getKey)
        .findFirst();
  }

  private List<String> keyHashesOf(Seat seat) {
    return seatsBySessionKeyHash.entrySet().stream()
        .filter(entry -> entry.getValue().equals(seat))
        .map(Map.Entry::getKey)
        .toList();
  }

  private void forgetKey(String keyHash) {
    seatsBySessionKeyHash.remove(keyHash);
    seatKeyStore.delete(keyHash);
  }

  boolean vacateSeatStillHeldBy(WebSocketSession session) {
    return seats.remove(session) != null;
  }

  // The players see the room anew as well: their phones leave to the television what it shows.
  void watch(WebSocketSession session, Room room) {
    roomCodesOfSpectators.put(session, room.code());
    showToEveryoneIn(room);
  }

  void forgetRoom(String roomCode, ServerMessage farewell) {
    seatsBySessionKeyHash.values().removeIf(seat -> seat.roomCode().equals(roomCode));
    roomCodesByKeyHashOfRemovedPlayer.values().removeIf(roomCode::equals);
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
  }

  /** The code of the room the connection has watched until now, if any. */
  Optional<String> stopWatching(WebSocketSession session) {
    return Optional.ofNullable(roomCodesOfSpectators.remove(session));
  }

  // Closing a connection makes the server report it as closed at once, which shows the room with
  // that player absent. Unwritable connections are therefore closed only after everyone was shown
  // this room, or the others would be shown it after the newer one.
  void showToEveryoneIn(Room room) {
    if (nobodyIsConnectedTo(room.code())) {
      return;
    }
    Instant now = clock.instant();
    List<RoundTypeView> offered = RoomProjection.roundTypeViews(roundTypes, room.code());
    int spectators = Collections.frequency(roomCodesOfSpectators.values(), room.code());
    // A director's device shows the room like a television does.
    boolean watched = spectators > 0 || room.directors().stream().anyMatch(Director::connected);
    RoomView spectatorView =
        RoomProjection.spectatorViewFor(room, offered, now).shown(now.toEpochMilli(), watched);
    deliverToEveryoneIn(
        room,
        (session, seat) ->
            Stream.concat(
                unlessShown(
                    session,
                    RoomProjection.viewFor(room, seat.nickname(), offered, now)
                        .shown(now.toEpochMilli(), watched)),
                spectatorsTold.getOrDefault(session, 0) == spectators
                    ? Stream.empty()
                    : Stream.of(new SpectatorCount(spectators))),
        session -> unlessShown(session, spectatorView));
  }

  // Rooms wait up to days for their players, and a change of the site settings goes to all rooms.
  private boolean nobodyIsConnectedTo(String roomCode) {
    return seats.values().stream().noneMatch(seat -> seat.roomCode().equals(roomCode))
        && !roomCodesOfSpectators.containsValue(roomCode);
  }

  // A view that differs from the last one a connection got only in the server time changes
  // nothing on the device, which counts remaining times from their start and end. Not sending it
  // keeps a real-time round with many inputs light: an input without effect goes to nobody.
  private Stream<ServerMessage> unlessShown(WebSocketSession session, RoomView view) {
    return withoutTime(view).equals(lastShown.get(session)) ? Stream.empty() : Stream.of(view);
  }

  private static RoomView withoutTime(RoomView view) {
    return view.shown(0, view.watched());
  }

  // Effects follow the view they belong to, and each participant gets only those it may know.
  void tellEveryoneIn(Room room, List<MatchEffect> effects) {
    List<ServerMessage> forSpectators =
        effects.stream()
            .flatMap(effect -> RoomProjection.spectatorEffectFor(effect).stream())
            .toList();
    deliverToEveryoneIn(
        room,
        (session, seat) ->
            effects.stream()
                .flatMap(
                    effect -> RoomProjection.effectFor(effect, room, seat.nickname()).stream()),
        session -> forSpectators.stream());
  }

  void tellEveryoneIn(Room room, ServerMessage message) {
    deliverToEveryoneIn(room, (session, seat) -> Stream.of(message), session -> Stream.of(message));
  }

  private void deliverToEveryoneIn(
      Room room,
      BiFunction<WebSocketSession, Seat, Stream<ServerMessage>> messagesForPlayer,
      Function<WebSocketSession, Stream<ServerMessage>> messagesForSpectator) {
    var unwritable = new ArrayList<WebSocketSession>();
    seats.forEach((session, seat) -> {
      if (seat.roomCode().equals(room.code())
          && !messagesForPlayer
              .apply(session, seat)
              .allMatch(message -> delivered(session, message))) {
        unwritable.add(session);
      }
    });
    roomCodesOfSpectators.forEach((session, roomCode) -> {
      if (roomCode.equals(room.code())
          && !messagesForSpectator
              .apply(session)
              .allMatch(message -> delivered(session, message))) {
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
    if (message instanceof RoomView view) {
      lastShown.put(session, withoutTime(view));
    } else if (message instanceof SpectatorCount count) {
      spectatorsTold.put(session, count.devices());
    }
  }

  void discardWriterOf(WebSocketSession session) {
    writers.remove(session);
    lastShown.remove(session);
    spectatorsTold.remove(session);
  }
}

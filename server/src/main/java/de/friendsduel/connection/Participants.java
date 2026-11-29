package de.friendsduel.connection;

import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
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
  private static final int SEND_TIME_LIMIT_MILLIS = 10_000;
  private static final int SEND_BUFFER_LIMIT_BYTES = 512 * 1024;

  private final Map<WebSocketSession, Seat> seats = new ConcurrentHashMap<>();
  private final Map<String, Seat> seatsBySessionKey = new ConcurrentHashMap<>();
  private final Map<WebSocketSession, WebSocketSession> writers = new ConcurrentHashMap<>();

  Participants(JsonMapper json) {
    this.json = json;
  }

  String grantSeat(WebSocketSession session, Seat seat) {
    String sessionKey = UUID.randomUUID().toString();
    seatsBySessionKey.put(sessionKey, seat);
    seat(session, seat);
    return sessionKey;
  }

  Optional<Seat> seatHeldWith(String sessionKey) {
    return Optional.ofNullable(sessionKey).map(seatsBySessionKey::get);
  }

  void seat(WebSocketSession session, Seat seat) {
    seats.values().removeIf(seat::equals);
    seats.put(session, seat);
  }

  Optional<Seat> seatIfAny(WebSocketSession session) {
    return Optional.ofNullable(seats.get(session));
  }

  Seat seatOf(WebSocketSession session) {
    return seatIfAny(session).orElseThrow(() -> new RejectionException("Du bist in keinem Raum."));
  }

  void requireNoSeat(WebSocketSession session) {
    if (seats.containsKey(session)) {
      throw new RejectionException("Du bist bereits in einem Raum.");
    }
  }

  void giveUpSeat(WebSocketSession session) {
    seatsBySessionKey.values().remove(seats.remove(session));
  }

  boolean forget(WebSocketSession session) {
    return seats.remove(session) != null;
  }

  // Closing a connection makes the server report it as closed at once, which shows the room with
  // that player absent. Unwritable connections are therefore closed only after everyone was shown
  // this room, or the others would be shown it after the newer one.
  void showToEveryoneIn(Room room) {
    var unwritable = new ArrayList<WebSocketSession>();
    seats.forEach((session, seat) -> {
      if (seat.roomCode().equals(room.code())
          && !tell(session, RoomProjection.viewFor(room, seat.nickname()))) {
        unwritable.add(session);
      }
    });
    unwritable.forEach(Participants::closeQuietly);
  }

  // A connection can break at any moment. That must not keep the remaining participants from
  // getting their view, nor fail the action of the player who caused it. Writing to a connection
  // that is closing is reported as an illegal state, sometimes while it still claims to be open;
  // one that stopped taking messages, like a phone with a locked screen, as an exceeded limit.
  boolean tell(WebSocketSession session, ServerMessage message) {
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

  void send(WebSocketSession session, ServerMessage message) throws IOException {
    writers
        .computeIfAbsent(
            session,
            connection ->
                new ConcurrentWebSocketSessionDecorator(
                    connection, SEND_TIME_LIMIT_MILLIS, SEND_BUFFER_LIMIT_BYTES))
        .sendMessage(new TextMessage(json.writeValueAsString(message)));
  }

  void disconnected(WebSocketSession session) {
    writers.remove(session);
  }
}

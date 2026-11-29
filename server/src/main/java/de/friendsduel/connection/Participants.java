package de.friendsduel.connection;

import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import tools.jackson.databind.json.JsonMapper;

@Component
class Participants {

  private final JsonMapper json;
  private static final int SEND_TIME_LIMIT_MILLIS = 10_000;
  private static final int SEND_BUFFER_LIMIT_BYTES = 512 * 1024;

  private final Map<WebSocketSession, Seat> seats = new ConcurrentHashMap<>();
  private final Map<WebSocketSession, WebSocketSession> writers = new ConcurrentHashMap<>();

  Participants(JsonMapper json) {
    this.json = json;
  }

  void seat(WebSocketSession session, Seat seat) {
    seats.put(session, seat);
  }

  Seat seatOf(WebSocketSession session) {
    Seat seat = seats.get(session);
    if (seat == null) {
      throw new RejectionException("Du bist in keinem Raum.");
    }
    return seat;
  }

  void requireNoSeat(WebSocketSession session) {
    if (seats.containsKey(session)) {
      throw new RejectionException("Du bist bereits in einem Raum.");
    }
  }

  void forget(WebSocketSession session) {
    seats.remove(session);
  }

  void showToEveryoneIn(Room room) {
    seats.forEach((session, seat) -> {
      if (seat.roomCode().equals(room.code())) {
        tell(session, RoomProjection.viewFor(room, seat.nickname()));
      }
    });
  }

  // A connection can break at any moment. That must not keep the remaining participants from
  // getting their view, nor fail the action of the player who caused it. Writing to a connection
  // that is closing is reported as an illegal state, sometimes while it still claims to be open.
  void tell(WebSocketSession session, ServerMessage message) {
    try {
      send(session, message);
    } catch (IOException | IllegalStateException cannotBeWrittenTo) {
      forget(session);
      closeQuietly(session);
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
    forget(session);
    writers.remove(session);
  }
}

package de.friendsduel.connection;

import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import tools.jackson.databind.json.JsonMapper;

@Component
class Participants {

  private final JsonMapper json;
  private final Map<WebSocketSession, Seat> seats = new ConcurrentHashMap<>();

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

  void forget(WebSocketSession session) {
    seats.remove(session);
  }

  void showToEveryoneIn(Room room) {
    seats.forEach((session, seat) -> {
      if (seat.roomCode().equals(room.code())) {
        showTo(session, RoomProjection.viewFor(room, seat.nickname()));
      }
    });
  }

  // A connection can break at any moment. That must not keep the remaining participants from
  // getting their view, nor fail the action of the player who caused it.
  private void showTo(WebSocketSession session, RoomView view) {
    try {
      send(session, view);
    } catch (IOException | IllegalStateException brokenConnection) {
      forget(session);
    }
  }

  void send(WebSocketSession session, ServerMessage message) throws IOException {
    TextMessage text = new TextMessage(json.writeValueAsString(message));
    // A WebSocket session fails when two threads write to it at once, and views for one
    // participant are sent from the thread of whoever acted.
    synchronized (session) {
      session.sendMessage(text);
    }
  }
}

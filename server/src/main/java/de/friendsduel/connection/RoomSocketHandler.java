package de.friendsduel.connection;

import de.friendsduel.protocol.ClientMessage;
import de.friendsduel.protocol.OpenRoom;
import de.friendsduel.protocol.Rejected;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.RoomRegistry;
import java.io.IOException;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.json.JsonMapper;

@Component
class RoomSocketHandler extends TextWebSocketHandler {

  private final JsonMapper json;
  private final RoomRegistry rooms;

  RoomSocketHandler(JsonMapper json, RoomRegistry rooms) {
    this.json = json;
    this.rooms = rooms;
  }

  @Override
  protected void handleTextMessage(WebSocketSession session, TextMessage message)
      throws IOException {
    ServerMessage reply = replyTo(json.readValue(message.getPayload(), ClientMessage.class));
    session.sendMessage(new TextMessage(json.writeValueAsString(reply)));
  }

  private ServerMessage replyTo(ClientMessage message) {
    try {
      return switch (message) {
        case OpenRoom openRoom -> openRoom(openRoom);
      };
    } catch (RejectionException rejection) {
      return new Rejected(rejection.getMessage());
    }
  }

  private ServerMessage openRoom(OpenRoom request) {
    var opener = new Player(Nickname.validated(request.nickname()), request.team(), true);
    return rooms.open(opener).viewFor(opener);
  }
}

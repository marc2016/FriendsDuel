package de.friendsduel.connection;

import de.friendsduel.protocol.ChangeTeam;
import de.friendsduel.protocol.ClientMessage;
import de.friendsduel.protocol.FindRoom;
import de.friendsduel.protocol.JoinRoom;
import de.friendsduel.protocol.LeaveRoom;
import de.friendsduel.protocol.OpenRoom;
import de.friendsduel.protocol.Rejected;
import de.friendsduel.protocol.RoomFound;
import de.friendsduel.protocol.RoomLeft;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import java.io.IOException;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.json.JsonMapper;

@Component
class RoomSocketHandler extends TextWebSocketHandler {

  private final JsonMapper json;
  private final RoomRegistry rooms;
  private final Participants participants;

  RoomSocketHandler(JsonMapper json, RoomRegistry rooms, Participants participants) {
    this.json = json;
    this.rooms = rooms;
    this.participants = participants;
  }

  @Override
  protected void handleTextMessage(WebSocketSession session, TextMessage message)
      throws IOException {
    try {
      handle(session, json.readValue(message.getPayload(), ClientMessage.class));
    } catch (RejectionException rejection) {
      participants.send(session, new Rejected(rejection.getMessage()));
    }
  }

  @Override
  public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
    participants.forget(session);
  }

  private void handle(WebSocketSession session, ClientMessage message) throws IOException {
    switch (message) {
      case OpenRoom openRoom -> {
        var nickname = new Nickname(openRoom.nickname());
        takeSeat(session, rooms.open(nickname, openRoom.team()), nickname);
      }
      case FindRoom findRoom ->
          participants.send(session, new RoomFound(rooms.find(findRoom.code()).code()));
      case JoinRoom joinRoom -> {
        var nickname = new Nickname(joinRoom.nickname());
        Room room =
            rooms.change(joinRoom.code(), found -> found.joinedBy(nickname, joinRoom.team()));
        takeSeat(session, room, nickname);
      }
      case ChangeTeam changeTeam -> {
        Seat seat = participants.seatOf(session);
        participants.showToEveryoneIn(
            rooms.change(
                seat.roomCode(),
                room -> room.withPlayerInTeam(seat.nickname(), changeTeam.team())));
      }
      case LeaveRoom leaveRoom -> {
        Seat seat = participants.seatOf(session);
        Room room = rooms.change(seat.roomCode(), found -> found.leftBy(seat.nickname()));
        participants.forget(session);
        participants.send(session, new RoomLeft());
        participants.showToEveryoneIn(room);
      }
    }
  }

  private void takeSeat(WebSocketSession session, Room room, Nickname nickname) {
    participants.seat(session, new Seat(room.code(), nickname));
    participants.showToEveryoneIn(room);
  }
}

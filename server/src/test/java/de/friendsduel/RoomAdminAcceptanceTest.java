package de.friendsduel;

import static de.friendsduel.RoomViews.adminsIn;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Player;
import de.friendsduel.room.RoomRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoomAdminAcceptanceTest {

  @LocalServerPort private int port;
  @Autowired private RoomRegistry rooms;

  @Test
  void playerRemovedByTheRoomAdminLosesTheSeatAndIsToldSo() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      anna.send(
          """
          {"type":"removePlayer","nickname":"Ben"}
          """);

      assertThat(ben.nextMessage().get("type").asString()).isEqualTo("removedFromRoom");
      assertThat(nicknamesIn(anna.nextMessage())).containsExactly("Anna");
      assertThat(benAgain.returnToSeat(ben.sessionKey()).get("type").asString())
          .isEqualTo("roomLeft");
    }
  }

  @Test
  void playerRemovedWhileAwayIsToldSoWhenTheBrowserReturnsAndGetsNoSeat() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      ben.loseConnection();
      anna.nextMessage();

      anna.send(
          """
          {"type":"removePlayer","nickname":"Ben"}
          """);
      assertThat(nicknamesIn(anna.nextMessage())).containsExactly("Anna");

      assertThat(benAgain.returnToSeat(ben.sessionKey()).get("type").asString())
          .isEqualTo("removedFromRoom");
    }
  }

  @Test
  void playerWithoutTheRoleRoomAdminCannotRemoveAnotherPlayerAndTheRoomStaysUnchanged()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      ben.send(
          """
          {"type":"removePlayer","nickname":"Anna"}
          """);

      JsonNode reply = ben.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Raum-Admin.");
      assertThat(nicknamesIn(cleo.joinRoom(code, "Cleo", "BLUE")))
          .containsExactly("Anna", "Ben", "Cleo");
    }
  }

  @Test
  void playerMovedByTheRoomAdminInTheLobbyBelongsToTheOtherTeamForAllParticipants()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      anna.send(
          """
          {"type":"movePlayer","nickname":"Ben","team":"RED"}
          """);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Anna", "Ben");
        assertThat(nicknamesIn(teamOf(view, "BLUE"))).isEmpty();
      }
    }
  }

  @Test
  void playerWithoutTheRoleRoomAdminCannotMoveAnotherPlayerAndTheRoomStaysUnchanged()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      ben.send(
          """
          {"type":"movePlayer","nickname":"Anna","team":"BLUE"}
          """);

      JsonNode reply = ben.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Raum-Admin.");
      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "BLUE");
      assertThat(nicknamesIn(teamOf(viewOfCleo, "RED"))).containsExactly("Anna");
      assertThat(nicknamesIn(teamOf(viewOfCleo, "BLUE"))).containsExactly("Ben", "Cleo");
    }
  }

  @Test
  void roomAdminWhoLeavesTheLobbyHandsTheRoleAtOnceToTheConnectedPlayerLongestInTheRoom()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "RED");
      ben.nextMessage();

      anna.send(
          """
          {"type":"leaveRoom"}
          """);

      for (JsonNode view : new JsonNode[] {ben.nextMessage(), cleo.nextMessage()}) {
        assertThat(adminsIn(view)).containsExactly("Ben");
      }
    }
  }

  @Test
  void roomWhoseOnlyPlayerLeftTheLobbyHasNoRoomAdminUntilTheNextPlayerJoinsAndGetsTheRole()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      anna.send(
          """
          {"type":"leaveRoom"}
          """);
      anna.nextMessage();

      assertThat(rooms.find(code).players()).noneMatch(Player::admin);
      assertThat(adminsIn(ben.joinRoom(code, "Ben", "BLUE"))).containsExactly("Ben");
    }
  }
}

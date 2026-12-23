package de.friendsduel;

import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class LobbyAcceptanceTest {

  private static final int CHANGES_PER_PLAYER = 200;
  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String CURLS_IN_A_HOODIE =
      """
      {"build":"SLIM","skin":"SKY","hair":"CURLY","hairColour":"BROWN","top":"HOODIE",\
      "topColour":"BLUE","extras":[]}\
      """;

  @LocalServerPort private int port;

  @Test
  void playerWhoChoosesTheOtherTeamChangesTeamAndAllParticipantsSeeTheNewLineUp() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      anna.nextMessage();

      ben.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);

      for (JsonNode view : new JsonNode[] {ben.nextMessage(), anna.nextMessage()}) {
        assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Anna");
        assertThat(nicknamesIn(teamOf(view, "BLUE"))).containsExactly("Ben");
      }
    }
  }

  @Test
  void playerWhoChangesTeamOrIsMovedKeepsTheirFigureForEveryone() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoomWithAvatar(code, "Ben", "RED", CURLS_IN_A_HOODIE);
      anna.nextMessage();

      ben.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);
      ben.nextMessage();
      JsonNode afterChange = anna.nextMessage();
      anna.movePlayer("Ben", "RED");
      ben.nextMessage();
      JsonNode afterMove = anna.nextMessage();

      assertThat(nicknamesIn(teamOf(afterChange, "BLUE"))).containsExactly("Ben");
      assertThat(nicknamesIn(teamOf(afterMove, "RED"))).containsExactly("Anna", "Ben");
      for (JsonNode view : new JsonNode[] {afterChange, afterMove}) {
        assertThat(playerIn(view, "Ben").get("avatar")).isEqualTo(JSON.readTree(CURLS_IN_A_HOODIE));
      }
    }
  }

  @Test
  void playerWhoLeavesTheLobbyDisappearsForEveryoneAndTheNicknameIsFreeAgain() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      ben.send(
          """
          {"type":"leaveRoom"}
          """);

      assertThat(ben.nextMessage().get("type").asString()).isEqualTo("roomLeft");
      assertThat(nicknamesIn(anna.nextMessage())).containsExactly("Anna");
      assertThat(nicknamesIn(visitor.joinRoom(code, "Ben", "RED"))).containsExactly("Anna", "Ben");
    }
  }

  @Test
  void openingAnotherRoomWhileSittingInOneIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.send(
          """
          {"type":"openRoom","nickname":"Anna","team":"RED"}
          """);

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Du bist bereits in einem Raum.");
    }
  }

  @Test
  void joiningARoomWhileSittingInOneIsRejectedAndSeatsNobody() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");

      JsonNode reply = ben.joinRoom(code, "Benjamin", "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Du bist bereits in einem Raum.");
      assertThat(nicknamesIn(cleo.joinRoom(code, "Cleo", "RED")))
          .containsExactly("Anna", "Cleo", "Ben");
    }
  }

  @Test
  void changingTeamWithoutSittingInARoomIsRejected() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);

      JsonNode reply = visitor.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Du bist in keinem Raum.");
    }
  }

  @Test
  void leavingWithoutSittingInARoomIsRejected() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"leaveRoom"}
          """);

      JsonNode reply = visitor.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Du bist in keinem Raum.");
    }
  }

  @Test
  void playersWhoClosedTheirBrowserDoNotKeepTheOthersFromSeeingChanges() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      for (int number = 1; number <= 6; number++) {
        try (var passerBy = BrowserConnection.open(port)) {
          passerBy.joinRoom(code, "Gast " + number, "BLUE");
          anna.nextMessage();
        }
        expectViewThatShowsAsAbsent(anna, "Gast " + number);
      }

      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "RED");

      assertThat(nicknamesIn(teamOf(viewOfCleo, "RED"))).containsExactly("Anna", "Cleo");
      assertThat(nicknamesIn(teamOf(anna.nextMessage(), "RED"))).containsExactly("Anna", "Cleo");
    }
  }

  @Test
  void everyParticipantSeesEveryChangeWhenTwoPlayersActAtTheSameMoment() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      changeTeamBackAndForthAtTheSameMoment(anna, ben);

      // A change to the team a player is already in changes nothing and brings no view; every
      // other one does, and both end up seeing the last state: both in Rot.
      for (BrowserConnection participant : List.of(anna, ben)) {
        JsonNode last = participant.lastMessageOnceQuiet();
        assertThat(last.get("type").asString()).isEqualTo("roomView");
        assertThat(bothIn(last, "RED")).isTrue();
      }
    }
  }

  private static boolean bothIn(JsonNode view, String team) {
    for (JsonNode each : view.path("teams")) {
      if (each.get("id").asString().equals(team)) {
        return each.get("players").size() == 2;
      }
    }
    return false;
  }

  private static void expectViewThatShowsAsAbsent(BrowserConnection participant, String nickname)
      throws Exception {
    assertThat(playerIn(participant.nextMessage(), nickname).get("connected").asBoolean())
        .isFalse();
  }

  private static void changeTeamBackAndForthAtTheSameMoment(BrowserConnection... players) {
    try (var crowd = Executors.newFixedThreadPool(players.length)) {
      for (BrowserConnection player : players) {
        crowd.submit(() -> {
          for (int change = 1; change <= CHANGES_PER_PLAYER; change++) {
            player.send(
                """
                {"type":"changeTeam","team":"%s"}
                """
                    .formatted(change % 2 == 0 ? "RED" : "BLUE"));
          }
          return null;
        });
      }
    }
  }
}

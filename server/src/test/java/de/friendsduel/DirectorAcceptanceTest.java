package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

/** The room admin opens a room at the television and leaves the playing to the phones. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class DirectorAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void twoPhonesPlayAQuickGameThatTheTelevisionRuns() throws Exception {
    try (var television = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      openWithoutPlaying(television, "\"estimationDuel\"");
      JsonNode lobby = television.nextView();
      String code = lobby.get("code").asString();
      assertThat(RoomViews.nicknamesIn(lobby.get("teams"))).isEmpty();
      assertThat(lobby.get("playlist")).hasSize(1);
      assertThat(lobby.get("directors").get(0).get("self").asBoolean()).isTrue();
      assertThat(lobby.get("directors").get(0).get("admin").asBoolean()).isTrue();

      JsonNode seenByAnna = anna.joinRoom(code, "Anna", "RED");
      assertThat(seenByAnna.get("watched").asBoolean()).isTrue();
      assertThat(seenByAnna.get("directors").get(0).get("self").asBoolean()).isFalse();
      ben.joinRoom(code, "Ben", "BLUE");

      television.startEvening();
      television.nextViewIn("ROUND_BREAK");
      television.startNextRound();

      JsonNode round = television.nextViewIn("ROUND").get("match").get("round");
      assertThat(round.get("roundType").asString()).isEqualTo("estimationDuel");
      assertThat(round.get("allowedActions")).isEmpty();
      assertThat(anna.nextViewIn("ROUND").get("match").get("round").get("allowedActions"))
          .isNotEmpty();
    }
  }

  @Test
  void theTelevisionReturnsToItsRoomAfterAReload() throws Exception {
    try (var television = BrowserConnection.open(port);
        var again = BrowserConnection.open(port)) {
      openWithoutPlaying(television, null);
      television.nextView();
      String key = television.sessionKey();
      television.loseConnection();

      JsonNode view = again.returnToSeat(key);

      assertThat(view.get("directors").get(0).get("self").asBoolean()).isTrue();
      assertThat(view.get("directors").get(0).get("admin").asBoolean()).isTrue();
    }
  }

  @Test
  void theRoomAdminSwitchesInTheLobbyBetweenPlayingAndNot() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var phone = BrowserConnection.open(port);
        var again = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.send("{\"type\":\"stopPlaying\"}");
      JsonNode watching = anna.nextView();
      assertThat(RoomViews.nicknamesIn(watching.get("teams"))).isEmpty();

      phone.joinRoom(code, "Anna", "RED");
      anna.nextView();
      anna.send("{\"type\":\"startPlaying\",\"nickname\":\"Mia\",\"team\":\"BLUE\"}");

      JsonNode playing = anna.nextView();
      assertThat(RoomViews.selfIn(playing)).isEqualTo("Mia");
      assertThat(RoomViews.adminsIn(playing)).containsExactly("Mia");
      assertThat(playing.get("directors")).isEmpty();

      anna.loseConnection();
      assertThat(RoomViews.selfIn(again.returnToSeat(anna.sessionKey()))).isEqualTo("Mia");
    }
  }

  private static void openWithoutPlaying(BrowserConnection device, String game) throws Exception {
    device.send("{\"type\":\"openRoomWithoutPlaying\",\"game\":%s}".formatted(game));
  }
}

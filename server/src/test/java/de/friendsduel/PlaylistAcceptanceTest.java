package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class PlaylistAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void entryAddedByTheRoomAdminAppearsAtTheEndOfThePlaylistForAllParticipants() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 10);
      ben.nextMessage();
      anna.nextMessage();

      addTestRound(anna, 30);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(10, 30);
        assertThat(view.get("playlist").get(1).get("roundType").asString()).isEqualTo("testRound");
        assertThat(view.get("playlist").get(1).get("multiplier").asInt()).isEqualTo(1);
      }
    }
  }

  @Test
  void entryRemovedByTheRoomAdminLeavesTheRemainingEntryForAllParticipants() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 10);
      addTestRound(anna, 30);
      skipViews(2, anna, ben);

      anna.send(
          """
          {"type":"removePlaylistEntry","position":0}
          """);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(30);
      }
    }
  }

  @Test
  void entryMovedByTheRoomAdminShowsThePlaylistInTheNewOrderToAllParticipants() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 10);
      addTestRound(anna, 20);
      addTestRound(anna, 30);
      skipViews(3, anna, ben);

      anna.send(
          """
          {"type":"movePlaylistEntry","from":2,"to":0}
          """);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(30, 10, 20);
      }
    }
  }

  @Test
  void playerWithoutTheRoleRoomAdminCannotChangeThePlaylist() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      addTestRound(ben, 10);

      JsonNode reply = ben.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Raum-Admin.");
      assertThat(cleo.joinRoom(code, "Cleo", "BLUE").get("playlist")).isEmpty();
    }
  }

  @Test
  void multiplierSetByTheRoomAdminShowsAtTheEntryForAllParticipants() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 10);
      skipViews(1, anna, ben);

      setMultiplier(anna, 0, 3);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(view.get("playlist").get(0).get("multiplier").asInt()).isEqualTo(3);
      }
    }
  }

  @Test
  void multiplierOutsideOneToFiveIsRejectedAndTheEntryKeepsItsMultiplier() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      addTestRound(anna, 10);
      setMultiplier(anna, 0, 2);
      skipViews(2, anna);

      setMultiplier(anna, 0, 0);

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Der Multiplikator muss zwischen 1 und 5 liegen.");
      JsonNode viewOfBen = ben.joinRoom(code, "Ben", "BLUE");
      assertThat(viewOfBen.get("playlist").get(0).get("multiplier").asInt()).isEqualTo(2);
    }
  }

  @Test
  void testRoundSwitchedOnInTheServerConfigurationIsOfferedWithItsOwnSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);

      JsonNode testRound = anna.nextMessage().path("roundTypes").path(0);

      assertThat(testRound.path("id").asString("")).isEqualTo("testRound");
      assertThat(testRound.path("name").asString("")).isEqualTo("Testrunde");
      assertThat(testRound.path("defaultSettings").path("points").asInt(0)).isEqualTo(10);
    }
  }

  private static void setMultiplier(BrowserConnection admin, int position, int multiplier)
      throws Exception {
    admin.send(
        """
        {"type":"setMultiplier","position":%d,"multiplier":%d}
        """
            .formatted(position, multiplier));
  }

  private static void skipViews(int count, BrowserConnection... connections) throws Exception {
    for (var connection : connections) {
      for (int view = 0; view < count; view++) {
        connection.nextMessage();
      }
    }
  }

  private static void addTestRound(BrowserConnection admin, int points) throws Exception {
    admin.send(
        """
        {"type":"addPlaylistEntry","roundType":"testRound","settings":{"points":%d}}
        """
            .formatted(points));
  }

  private static List<Integer> pointsOfEntriesIn(JsonNode view) {
    return view.get("playlist")
        .valueStream()
        .map(entry -> entry.get("settings").get("points").asInt())
        .toList();
  }
}

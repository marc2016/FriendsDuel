package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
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
      anna.addTestRound(10);
      ben.nextMessage();
      anna.nextMessage();

      anna.addTestRound(30);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(10, 30);
        assertThat(view.get("playlist").get(1).get("roundType").asString()).isEqualTo("testRound");
        assertThat(view.get("playlist").get(1).get("multiplier").asInt()).isEqualTo(1);
      }
    }
  }

  @Test
  void entryAddedWithoutSettingsHasTheDefaultSettingsOfItsRoundTypeAndCountsOnce()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      anna.addPlaylistEntry("testRound");

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(10);
        assertThat(view.get("playlist").get(0).get("multiplier").asInt()).isEqualTo(1);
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
      anna.addTestRound(10);
      anna.addTestRound(30);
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
      anna.addTestRound(10);
      anna.addTestRound(20);
      anna.addTestRound(30);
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
  void movedEntryKeepsItsSettingsAndItsMultiplier() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.addTestRound(30);
      anna.setMultiplier(1, 3);
      skipViews(3, anna, ben);

      anna.send(
          """
          {"type":"movePlaylistEntry","from":1,"to":0}
          """);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(30, 10);
        assertThat(multipliersOfEntriesIn(view)).containsExactly(3, 1);
      }
    }
  }

  @Test
  void afterTheResultTheRoomAdminCanChangeThePlaylistAgainOnceANewEveningIsPrepared()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(30);
      skipViews(1, anna, ben);
      anna.startEvening();
      skipViews(1, anna, ben);
      ben.buzz();
      skipViews(1, anna, ben);
      anna.returnToLobby();
      skipViews(1, anna, ben);

      anna.addPlaylistEntry("testRound");

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(view.get("phase").asString()).isEqualTo("LOBBY");
        assertThat(pointsOfEntriesIn(view)).containsExactly(30, 10);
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

      ben.addTestRound(10);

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
      anna.addTestRound(10);
      skipViews(1, anna, ben);

      anna.setMultiplier(0, 3);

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
      anna.addTestRound(10);
      anna.setMultiplier(0, 2);
      skipViews(2, anna);

      anna.setMultiplier(0, 0);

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
      JsonNode testRound = anna.openRoomSeeingView("Anna").path("roundTypes").path(0);

      assertThat(testRound.path("id").asString("")).isEqualTo("testRound");
      assertThat(testRound.path("name").asString("")).isEqualTo("Testrunde");
      assertThat(testRound.path("defaultSettings").path("points").asInt(0)).isEqualTo(10);
    }
  }

  private static List<Integer> multipliersOfEntriesIn(JsonNode view) {
    return view.get("playlist")
        .valueStream()
        .map(entry -> entry.get("multiplier").asInt())
        .toList();
  }

  private static List<Integer> pointsOfEntriesIn(JsonNode view) {
    return view.get("playlist")
        .valueStream()
        .map(entry -> entry.get("settings").get("points").asInt())
        .toList();
  }
}

package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

/** The room admin changes from game to game in a room without a playlist (issue 457). */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class ChangeGameAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void inTheLobbyTheNewGameTakesThePlaceOfTheOldOneAndWaitsForTheStart() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", null);
      anna.nextViewIn("LOBBY");

      changeGame(anna, "taboo");

      JsonNode lobby = anna.nextView();
      assertThat(lobby.get("phase").asString()).isEqualTo("LOBBY");
      assertThat(lobby.get("playlist")).hasSize(1);
      assertThat(gameIn(lobby)).isEqualTo("taboo");
    }
  }

  @Test
  void duringAGameTheNewOneIsAnnouncedToEveryoneAtOnceWithoutPoints() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", null);
      String code = anna.nextViewIn("LOBBY").get("code").asString();
      ben.joinRoom(code, "Ben", "BLUE");
      anna.startEveningPastTheCard();
      anna.nextViewIn("ROUND");
      anna.correctScore("RED", 30);

      changeGame(anna, "majorityGame");

      JsonNode announced =
          ben.nextViewWhere(view ->
              view.get("phase").asString().equals("ROUND_BREAK")
                  && gameIn(view).equals("majorityGame"));
      assertThat(announced.get("code").asString()).isEqualTo(code);
      assertThat(announced.get("match").get("round").isNull()).isTrue();
      assertThat(announced.get("match").get("scores"))
          .allMatch(score -> score.get("points").asInt() == 0);

      anna.acceptAnnouncement();
      ben.acceptAnnouncement();
      assertThat(ben.nextViewIn("ROUND").get("match").get("round").get("roundType").asString())
          .isEqualTo("majorityGame");
    }
  }

  @Test
  void afterAGameTheNextOneFollowsWithoutTheWayThroughTheLobby() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", 1);
      anna.nextViewIn("ROUND");
      anna.skipRound();
      anna.nextViewIn("RESULT");

      changeGame(anna, "tapRace");

      assertThat(gameIn(anna.nextViewIn("ROUND_BREAK"))).isEqualTo("tapRace");
      anna.acceptAnnouncement();
      anna.nextViewIn("ROUND");
    }
  }

  @Test
  void aloneWithBotsAGameThatNeedsPeopleIsRejectedAndTheOldOneGoesOn() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", 1);
      anna.nextViewIn("ROUND");

      changeGame(anna, "taboo");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Bots können dieses Spiel noch nicht spielen.");
    }
  }

  @Test
  void onlyTheRoomAdminChangesTheGameAndOnlyWithoutAPlaylist() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", null);
      ben.joinRoom(anna.nextViewIn("LOBBY").get("code").asString(), "Ben", "BLUE");

      changeGame(ben, "tapRace");
      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");

      anna.addPlaylistEntry("majorityGame");
      changeGame(anna, "tapRace");
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel lässt sich nur wechseln, wenn der Abend keine Playlist hat.");
    }
  }

  @Test
  void aRoomAdminWhoDoesNotPlayChangesTheGameToo() throws Exception {
    try (var television = BrowserConnection.open(port)) {
      television.send(
          """
          {"type":"openRoomWithoutPlaying","game":"estimationDuel"}
          """);
      television.nextViewIn("LOBBY");

      changeGame(television, "taboo");

      assertThat(gameIn(television.nextView())).isEqualTo("taboo");
    }
  }

  @Test
  void aGameNotOnOfferIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", null);
      anna.nextViewIn("LOBBY");

      changeGame(anna, "testRound");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Dieses Spiel ist gerade nicht verfügbar.");
    }
  }

  private static String gameIn(JsonNode view) {
    return view.get("playlist").get(0).get("roundType").asString();
  }

  private static void changeGame(BrowserConnection admin, String game) throws Exception {
    admin.send(
        """
        {"type":"changeGame","game":"%s"}
        """
            .formatted(game));
  }

  private static void openQuickGame(BrowserConnection visitor, String game, Integer bots)
      throws Exception {
    visitor.send(
        """
        {"type":"openQuickGame","nickname":"Anna","team":"RED","game":"%s","bots":%s}
        """
            .formatted(game, bots));
  }
}

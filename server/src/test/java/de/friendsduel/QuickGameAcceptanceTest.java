package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

/** The library of a visitor without a room: the games on offer, and one of them started at once. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class QuickGameAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void theCatalogHoldsTheGamesOnOfferAndSaysWhatOnePlayerCanDoWithThem() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      List<JsonNode> games = catalogFor(visitor);

      assertThat(games)
          .extracting(game -> game.get("roundType").get("id").asString())
          .contains("estimationDuel", "tapRace", "taboo")
          .doesNotContain("testRound", "posterRound");
      assertThat(soloPlayOf("estimationDuel", games)).isEqualTo("AGAINST_BOTS");
      assertThat(soloPlayOf("towerDefense", games)).isEqualTo("AGAINST_BOTS");
      assertThat(soloPlayOf("bluffGame", games)).isEqualTo("ALONE");
      assertThat(soloPlayOf("taboo", games)).isEqualTo("IMPOSSIBLE");
      assertThat(soloPlayOf("whoAmI", games)).isEqualTo("IMPOSSIBLE");
    }
  }

  @Test
  void aQuickGameWaitsInTheLobbyWithTheGameInThePlaylistUntilAFriendJoins() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", null);

      JsonNode lobby = anna.nextMessage();
      assertThat(lobby.get("type").asString()).isEqualTo("roomView");
      assertThat(lobby.get("phase").asString()).isEqualTo("LOBBY");
      assertThat(lobby.get("playlist")).hasSize(1);
      assertThat(lobby.get("playlist").get(0).get("roundType").asString())
          .isEqualTo("estimationDuel");
      assertThat(RoomViews.playerIn(lobby, "Anna").get("admin").asBoolean()).isTrue();

      JsonNode joined = ben.joinRoom(lobby.get("code").asString(), "Ben", "BLUE");
      assertThat(joined.get("playlist")).hasSize(1);
    }
  }

  @Test
  void aGameWithBotsStartsAtOnceAndSharesThemAmongTheTeams() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", 4);

      JsonNode first = anna.nextMessage();

      assertThat(first.get("type").asString()).isEqualTo("roomView");
      assertThat(first.get("phase").asString()).isEqualTo("ROUND");
      assertThat(first.get("match").get("round").get("roundType").asString())
          .isEqualTo("estimationDuel");
      assertThat(RoomViews.nicknamesIn(RoomViews.teamOf(first, "RED"))).hasSize(3);
      assertThat(RoomViews.nicknamesIn(RoomViews.teamOf(first, "BLUE"))).hasSize(2);
      assertThat(RoomViews.playerIn(first, "Byte").get("bot").asString()).isEqualTo("MEDIUM");
    }
  }

  @Test
  void everyGameOnOfferForOnePlayerStartsAndDoesNotEndAtOnce() throws Exception {
    List<JsonNode> games;
    try (var visitor = BrowserConnection.open(port)) {
      games = catalogFor(visitor);
    }
    for (JsonNode game : games) {
      if (game.get("soloPlay").asString().equals("IMPOSSIBLE")) {
        continue;
      }
      String id = game.get("roundType").get("id").asString();
      try (var anna = BrowserConnection.open(port)) {
        openQuickGame(anna, id, 1);

        assertThat(anna.nextMessage().path("phase").asString()).as(id).isEqualTo("ROUND");
      }
    }
  }

  @ParameterizedTest
  @ValueSource(ints = {0, 12, -1})
  void onlyOneToElevenBotsFitIntoARoom(int bots) throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "estimationDuel", bots);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Es können 1 bis 11 Bots mitspielen.");
    }
  }

  @Test
  void aGameThatNeedsPeopleIsNotStartedWithBots() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, "taboo", 3);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Bots können dieses Spiel noch nicht spielen.");
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"testRound", "noSuchGame"})
  void aGameNotOnOfferIsRejectedWithTheCurrentCatalogAndWithoutARoom(String game) throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      openQuickGame(anna, game, null);

      assertThat(anna.nextMessage().get("type").asString()).isEqualTo("gameCatalog");
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Dieses Spiel ist gerade nicht verfügbar.");
      anna.openRoom("Anna");
    }
  }

  @Test
  void whoSitsInARoomOpensNoQuickGameBesideIt() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      openQuickGame(anna, "estimationDuel", null);

      assertThat(anna.nextRejection().get("message").asString()).isNotBlank();
    }
  }

  private static List<JsonNode> catalogFor(BrowserConnection visitor) throws Exception {
    visitor.send(
        """
        {"type":"showGameCatalog"}
        """);
    var games = new ArrayList<JsonNode>();
    visitor.nextMessageOfType("gameCatalog").get("games").forEach(games::add);
    return games;
  }

  private static String soloPlayOf(String id, List<JsonNode> games) {
    return games.stream()
        .filter(game -> game.get("roundType").get("id").asString().equals(id))
        .map(game -> game.get("soloPlay").asString())
        .findFirst()
        .orElseThrow();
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

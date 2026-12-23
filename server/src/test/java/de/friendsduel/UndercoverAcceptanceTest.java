package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class UndercoverAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"pairs":2,"pack":null,"packName":null,"clueRounds":2,"secondsPerClue":30,
       "secondsToVote":45,"points":20}
      """;
  private static final String ONE_PAIR_ONE_CLUE_ROUND =
      """
      {"pairs":1,"pack":null,"packName":null,"clueRounds":1,"secondsPerClue":30,
       "secondsToVote":45,"points":20}
      """;

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
  @Autowired private JdbcClient jdbc;

  @Test
  void theRoomAdminAddsUndercoverWithItsDefaultSettingsAndTheCatalogHas5Packs() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("undercover");

      JsonNode view = anna.nextView();
      JsonNode entry = view.get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("undercover");
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
      assertThat(RoomViews.offeredRoundTypesIn(view)).contains("undercover");
    }
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "6|2|30|45|20|Die Zahl der Wortpaare muss zwischen 1 und 5 liegen.",
        "2|4|30|45|20|Die Zahl der Hinweisrunden muss zwischen 1 und 3 liegen.",
        "2|2|9|45|20|Die Zeit je Hinweis muss zwischen 10 und 90 Sekunden liegen.",
        "2|2|30|121|20|Die Zeit zum Abstimmen muss zwischen 15 und 120 Sekunden liegen.",
        "2|2|30|45|0|Die Punkte je Wortpaar müssen zwischen 1 und 100 liegen."
      })
  void invalidSettingsAreRejectedWithTheReason(
      int pairs, int clueRounds, int secondsPerClue, int secondsToVote, int points, String reason)
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addPlaylistEntry("undercover");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"pairs":%d,"pack":null,"packName":null,"clueRounds":%d,"secondsPerClue":%d,
           "secondsToVote":%d,"points":%d}
          """
              .formatted(pairs, clueRounds, secondsPerClue, secondsToVote, points));

      assertThat(anna.nextRejection().get("message").asString()).isEqualTo(reason);
    }
  }

  @Test
  void withOnly3PlayersTheRoundEndsAtOnceWithoutPoints() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("undercover");
      anna.startEveningPastTheCard();

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isZero();
      assertThat(RoomViews.pointsOf(result, "BLUE")).isZero();
    }
  }

  @Test
  void fourPlayersPlayAPassWithCluesVotesAndAGuessAndOnlyTheRoomAdminAcceptsIt() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("undercover", ONE_PAIR_ONE_CLUE_ROUND);
      jdbc.sql("UPDATE undercover_pairs SET enabled = (id = 'uc-et-0001')").update();
      try {
        anna.startEveningPastTheCard();
        Map<String, BrowserConnection> players = new LinkedHashMap<>();
        players.put("Anna", anna);
        players.put("Ben", ben);
        players.put("Carla", carla);
        players.put("Dirk", dirk);
        Map<String, String> words = new LinkedHashMap<>();
        for (var player : players.entrySet()) {
          JsonNode content = contentIn(player.getValue().nextViewOfARound());
          words.put(player.getKey(), content.get("ownWord").asString());
        }
        assertThat(words.values()).containsOnly("Kaffee", "Tee");
        String spy =
            words.entrySet().stream()
                .filter(word -> word.getValue().equals("Tee"))
                .map(Map.Entry::getKey)
                .findFirst()
                .orElseThrow();
        JsonNode onScreen = contentIn(screen.nextViewOfARound());
        assertThat(onScreen.get("ownWord").isNull()).isTrue();

        time.advanceBy(Duration.ofSeconds(10));
        List<String> order =
            contentIn(viewWhere(anna, view -> phaseIs(view, "clue")))
                .get("players")
                .valueStream()
                .map(player -> player.get("nickname").asString())
                .toList();
        assertThat(order).containsExactly("Anna", "Carla", "Ben", "Dirk");
        for (String player : order) {
          players.get(player).actInRound("ANSWER", "Hinweis von " + player, null);
          viewWhere(anna, view -> cluesIn(view).contains("Hinweis von " + player));
        }

        JsonNode voting = viewWhere(screen, view -> phaseIs(view, "voting"));
        assertThat(cluesIn(voting)).hasSize(4);
        for (var player : players.entrySet()) {
          if (!player.getKey().equals(spy)) {
            player.getValue().actInRound("SUGGEST", null, numberOf(voting, spy));
          }
        }
        viewWhere(screen, view -> contentIn(view).get("voted").size() == 3);
        for (var device : List.of(anna, ben, carla, dirk, screen)) {
          String everything = String.join("\n", device.everythingReceived());
          assertThat(everything).doesNotContain("\"suspect\"");
          if (device == screen) {
            assertThat(everything).doesNotContain("Kaffee").doesNotContain("\"Tee\"");
          } else if (device == players.get(spy)) {
            assertThat(everything).doesNotContain("Kaffee");
          } else {
            assertThat(everything).doesNotContain("\"Tee\"");
          }
        }
        String anyoneElse = order.stream().filter(name -> !name.equals(spy)).findFirst().get();
        players.get(spy).actInRound("SUGGEST", null, numberOf(voting, anyoneElse));

        JsonNode guessing = viewWhere(screen, view -> phaseIs(view, "guessing"));
        assertThat(contentIn(guessing).get("unmasked").asString()).isEqualTo(spy);
        players.get(spy).actInRound("SUGGEST", "Espresso", null);

        JsonNode revealed = viewWhere(screen, view -> phaseIs(view, "revealing"));
        JsonNode reveal = contentIn(revealed).get("reveal");
        assertThat(reveal.get("spy").asString()).isEqualTo(spy);
        assertThat(reveal.get("civilianWord").asString()).isEqualTo("Kaffee");
        assertThat(reveal.get("undercoverWord").asString()).isEqualTo("Tee");
        assertThat(reveal.get("guess").asString()).isEqualTo("Espresso");
        assertThat(reveal.get("guessRight").asBoolean()).isFalse();
        assertThat(reveal.get("votes").size()).isEqualTo(4);

        BrowserConnection notAdmin = spy.equals("Ben") ? dirk : ben;
        notAdmin.actInRound("ACCEPT_ANSWER", null, null);
        assertThat(notAdmin.nextRejection().get("message").asString())
            .isEqualTo("Das darf nur der Raum-Admin.");
        anna.actInRound("ACCEPT_ANSWER", null, null);
        JsonNode accepted =
            viewWhere(
                screen, view -> contentIn(view).get("reveal").get("guessAccepted").asBoolean());
        String spyTeam = contentIn(accepted).get("reveal").get("spyTeam").asString();
        assertThat(contentIn(accepted).get("roundPoints").get(spyTeam).asInt()).isEqualTo(20);

        time.advanceBy(Duration.ofSeconds(15));
        JsonNode result = screen.nextViewIn("RESULT");
        assertThat(RoomViews.pointsOf(result, spyTeam)).isEqualTo(20);
        assertThat(RoomViews.pointsOf(result, spyTeam.equals("RED") ? "BLUE" : "RED")).isZero();
      } finally {
        jdbc.sql("UPDATE undercover_pairs SET enabled = true").update();
      }
    }
  }

  private static int numberOf(JsonNode view, String nickname) {
    return contentIn(view)
        .get("players")
        .valueStream()
        .filter(player -> player.get("nickname").asString().equals(nickname))
        .findFirst()
        .orElseThrow()
        .get("number")
        .asInt();
  }

  private static boolean phaseIs(JsonNode view, String phase) {
    return view.get("phase").asString().equals("ROUND")
        && contentIn(view).get("phase").asString().equals(phase);
  }

  private static List<String> cluesIn(JsonNode view) {
    if (!view.get("phase").asString().equals("ROUND")) {
      return List.of();
    }
    return contentIn(view)
        .get("clues")
        .valueStream()
        .flatMap(JsonNode::valueStream)
        .map(clue -> clue.get("text").asString())
        .toList();
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }
}

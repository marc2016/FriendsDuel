package de.friendsduel;

import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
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
class WhoAmIAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"pack":null,"packName":null,"questionsPerPlayer":5,"secondsPerTurn":60,"secondsToVote":20,
       "maxMinutes":15,"basePoints":5,"pointsPerSpareQuestion":3}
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
  @Autowired private JdbcClient jdbc;

  @Test
  void theRoomAdminAddsWhoAmIWithAllPacks5Questions60And20Seconds15MinutesAnd5Plus3Points()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("whoAmI");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("whoAmI");
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void withoutSelectableTermsWhoAmIIsNotOfferedButAnEntryInThePlaylistStays() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("whoAmI");
      anna.nextView();
      jdbc.sql("UPDATE whoami_terms SET enabled = false").update();
      try {
        JsonNode view = ben.joinRoom(code, "Ben", "BLUE");

        assertThat(offeredRoundTypesIn(view)).doesNotContain("whoAmI");
        assertThat(view.get("playlist").findValuesAsString("roundType")).containsExactly("whoAmI");
      } finally {
        jdbc.sql("UPDATE whoami_terms SET enabled = true").update();
      }
    }
  }

  @Test
  void anEntryOfTierreichWith8Questions90And15Seconds20MinutesAnd10Plus2PointsIsShownAndPlayedSo()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("whoAmI");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"pack":"tiere","packName":"Tierreich","questionsPerPlayer":8,"secondsPerTurn":90,"secondsToVote":15,
           "maxMinutes":20,"basePoints":10,"pointsPerSpareQuestion":2}
          """);
      anna.nextView();

      JsonNode settings = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0).get("settings");
      assertThat(settings)
          .isEqualTo(
              JSON.readTree(
                  """
                  {"pack":"tiere","packName":"Tierreich","questionsPerPlayer":8,"secondsPerTurn":90,"secondsToVote":15,
                   "maxMinutes":20,"basePoints":10,"pointsPerSpareQuestion":2}
                  """));
      anna.startEveningPastTheCard();
      JsonNode annasTurn = anna.nextViewOfARound();
      assertThat(remainingTimeIn(annasTurn)).isEqualTo(Duration.ofSeconds(90));
      assertThat(playerIn(contentIn(annasTurn), "Anna").get("questionsLeft").asInt()).isEqualTo(8);
      String annasTerm = playerIn(contentIn(ben.nextViewOfARound()), "Anna").get("term").asString();
      String bensTerm = playerIn(contentIn(annasTurn), "Ben").get("term").asString();
      assertThat(packOf(annasTerm)).isEqualTo("tiere");
      assertThat(packOf(bensTerm)).isEqualTo("tiere");
      anna.actInRound("ANSWER", "Zzzz", 2);
      assertThat(remainingTimeIn(anna.nextViewOfARound())).isEqualTo(Duration.ofSeconds(15));
      ben.actInRound("SUGGEST", null, 1);
      viewWhere(ben, view -> contentIn(view).get("turn").get("player").asString().equals("Ben"));

      ben.actInRound("ANSWER", bensTerm, 2);

      JsonNode guessed =
          viewWhere(ben, view -> playerIn(contentIn(view), "Ben").get("points").isNumber());
      assertThat(playerIn(contentIn(guessed), "Ben").get("points").asInt()).isEqualTo(10 + 2 * 8);
    }
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "1|60|20|15|5|3|Die Zahl der Fragen je Spieler muss zwischen 2 und 15 liegen.",
        "16|60|20|15|5|3|Die Zahl der Fragen je Spieler muss zwischen 2 und 15 liegen.",
        "5|19|20|15|5|3|Die Zeit je Zug muss zwischen 20 und 180 Sekunden liegen.",
        "5|181|20|15|5|3|Die Zeit je Zug muss zwischen 20 und 180 Sekunden liegen.",
        "5|60|9|15|5|3|Die Zeit je Abstimmung muss zwischen 10 und 60 Sekunden liegen.",
        "5|60|61|15|5|3|Die Zeit je Abstimmung muss zwischen 10 und 60 Sekunden liegen.",
        "5|60|20|4|5|3|Die Höchstdauer muss zwischen 5 und 60 Minuten liegen.",
        "5|60|20|61|5|3|Die Höchstdauer muss zwischen 5 und 60 Minuten liegen.",
        "5|60|20|15|51|3|Die Grundpunkte müssen zwischen 0 und 50 liegen.",
        "5|60|20|15|5|21|Die Punkte je übriger Frage müssen zwischen 0 und 20 liegen.",
        "5|60|20|15|0|0|Ein richtiger Tipp muss Punkte bringen."
      })
  void invalidSettingsAreRejectedWithTheReasonAndTheEntryKeepsItsSettings(
      int questionsPerPlayer,
      int secondsPerTurn,
      int secondsToVote,
      int maxMinutes,
      int basePoints,
      int pointsPerSpareQuestion,
      String reason)
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("whoAmI");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"pack":null,"packName":null,"questionsPerPlayer":%d,"secondsPerTurn":%d,"secondsToVote":%d,
           "maxMinutes":%d,"basePoints":%d,"pointsPerSpareQuestion":%d}
          """
              .formatted(
                  questionsPerPlayer,
                  secondsPerTurn,
                  secondsToVote,
                  maxMinutes,
                  basePoints,
                  pointsPerSpareQuestion));

      assertThat(anna.nextRejection().get("message").asString()).isEqualTo(reason);
      JsonNode entry = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void aPackTheCatalogDoesNotKnowIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addPlaylistEntry("whoAmI");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"pack":"kochen","packName":"Kochen","questionsPerPlayer":5,"secondsPerTurn":60,"secondsToVote":20,
           "maxMinutes":15,"basePoints":5,"pointsPerSpareQuestion":3}
          """);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Dieses Paket gibt es im Katalog nicht.");
    }
  }

  @Test
  void theRoomAdminCanChooseOneOfThe5PacksWithSelectableTermsByName() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode whoAmI =
          anna.openRoomSeeingView("Anna")
              .get("roundTypes")
              .valueStream()
              .filter(roundType -> roundType.get("id").asString().equals("whoAmI"))
              .findFirst()
              .orElseThrow();

      JsonNode packs = whoAmI.get("settingsChoices").get("packs");
      assertThat(packs.findValuesAsString("name"))
          .containsExactly(
              "Promis & Stars",
              "Köpfe der Geschichte",
              "Figuren aus Film, Buch & Märchen",
              "Tierreich",
              "Dinge des Alltags");
      assertThat(packs.findValuesAsString("id"))
          .containsExactly("promis", "geschichte", "figuren", "tiere", "dinge");
      assertThat(packs.findValues("hasTerms")).allMatch(JsonNode::asBoolean);
    }
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }

  private static JsonNode playerIn(JsonNode content, String nickname) {
    return content
        .get("players")
        .valueStream()
        .filter(player -> player.get("nickname").asString().equals(nickname))
        .findFirst()
        .orElseThrow();
  }

  private String packOf(String term) {
    return jdbc.sql("SELECT pack FROM whoami_terms WHERE content->>'term' = ?")
        .param(term)
        .query(String.class)
        .single();
  }
}

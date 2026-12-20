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
class WordRoundAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"turns":3,"categories":5,"pack":null,"packName":null,"secondsToWrite":90,"secondsToCheck":40}
      """;

  private static final Duration SHOWING = Duration.ofSeconds(8);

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
  void theRoomAdminAddsStadtLandFlussAtTheEndWith3Turns5CategoriesFromAllPacks90And40Seconds()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addPlaylistEntry("majorityGame");

      anna.addPlaylistEntry("wordRound");

      JsonNode playlist = viewWhere(anna, view -> view.get("playlist").size() == 2).get("playlist");
      assertThat(playlist.get(1).get("roundType").asString()).isEqualTo("wordRound");
      assertThat(playlist.get(1).get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void withoutSelectableWordCategoriesStadtLandFlussIsNotOfferedButAnEntryInThePlaylistStays()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("wordRound");
      anna.nextView();
      jdbc.sql("UPDATE word_categories SET enabled = false").update();
      try {
        JsonNode view = ben.joinRoom(code, "Ben", "BLUE");

        assertThat(offeredRoundTypesIn(view)).doesNotContain("wordRound");
        assertThat(view.get("playlist").findValuesAsString("roundType"))
            .containsExactly("wordRound");
      } finally {
        jdbc.sql("UPDATE word_categories SET enabled = true").update();
      }
    }
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "0|5|90|40|Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.",
        "6|5|90|40|Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.",
        "3|2|90|40|Die Zahl der Kategorien muss zwischen 3 und 6 liegen.",
        "3|7|90|40|Die Zahl der Kategorien muss zwischen 3 und 6 liegen.",
        "3|5|29|40|Die Zeit zum Schreiben muss zwischen 30 und 300 Sekunden liegen.",
        "3|5|301|40|Die Zeit zum Schreiben muss zwischen 30 und 300 Sekunden liegen.",
        "3|5|90|14|Die Zeit zum Prüfen muss zwischen 15 und 120 Sekunden liegen.",
        "3|5|90|121|Die Zeit zum Prüfen muss zwischen 15 und 120 Sekunden liegen."
      })
  void invalidSettingsAreRejectedWithTheReasonAndTheEntryKeepsItsSettings(
      int turns, int categories, int secondsToWrite, int secondsToCheck, String reason)
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("wordRound");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"turns":%d,"categories":%d,"pack":null,"packName":null,
           "secondsToWrite":%d,"secondsToCheck":%d}
          """
              .formatted(turns, categories, secondsToWrite, secondsToCheck));

      assertThat(anna.nextRejection().get("message").asString()).isEqualTo(reason);
      JsonNode entry = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void anEntryOf2TurnsAnd4CategoriesFromEssenTrinken120And60SecondsIsShownToEveryoneAndPlayedSo()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("wordRound");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"turns":2,"categories":4,"pack":"essen-trinken","packName":"Essen & Trinken",
           "secondsToWrite":120,"secondsToCheck":60}
          """);
      anna.nextView();

      JsonNode settings = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0).get("settings");
      assertThat(settings.get("turns").asInt()).isEqualTo(2);
      assertThat(settings.get("categories").asInt()).isEqualTo(4);
      assertThat(settings.get("pack").asString()).isEqualTo("essen-trinken");
      assertThat(settings.get("packName").asString()).isEqualTo("Essen & Trinken");
      assertThat(settings.get("secondsToWrite").asInt()).isEqualTo(120);
      assertThat(settings.get("secondsToCheck").asInt()).isEqualTo(60);
      anna.startEveningPastTheCard();
      for (int turn = 1; turn <= 2; turn++) {
        int number = turn;
        JsonNode writing =
            viewWhere(
                anna,
                view ->
                    view.path("match").path("round").path("content").path("turnNumber").asInt()
                            == number
                        && contentIn(view).get("phase").asString().equals("writing"));
        assertThat(contentIn(writing).get("turnCount").asInt()).isEqualTo(2);
        assertThat(contentIn(writing).get("categories").valueStream().map(JsonNode::asString))
            .hasSize(4)
            .allSatisfy(category -> assertThat(packOf(category)).isEqualTo("essen-trinken"));
        assertThat(remainingTimeIn(writing)).isEqualTo(Duration.ofSeconds(120));
        time.advanceBy(Duration.ofSeconds(120));
        JsonNode checking =
            viewWhere(anna, view -> contentIn(view).get("phase").asString().equals("checking"));
        assertThat(remainingTimeIn(checking)).isEqualTo(Duration.ofSeconds(60));
        time.advanceBy(Duration.ofSeconds(60));
        viewWhere(anna, view -> contentIn(view).get("phase").asString().equals("showing"));
        time.advanceBy(SHOWING);
      }
      anna.nextViewIn("RESULT");
    }
  }

  private String packOf(String category) {
    return jdbc.sql("SELECT pack FROM word_categories WHERE content->>'name' = ?")
        .param(category)
        .query(String.class)
        .single();
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }
}

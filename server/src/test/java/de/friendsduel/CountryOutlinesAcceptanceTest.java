package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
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
class CountryOutlinesAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"outlines":8,"secondsPerHint":10,"pack":"laender-leicht","packName":"Länder: leicht"}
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
  void theRoomAdminAddsTheGameWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("countryOutlines");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void nobodyIsSentTheNameOrALaterHintEarly() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("countryOutlines");
      anna.startEveningPastTheCard();

      List<BrowserConnection> devices = List.of(anna, ben, screen);
      List<String> hints = List.of("land", "place", "firstLetter");
      String drawn = null;
      for (int shown = 0; shown <= hints.size(); shown++) {
        int now = shown;
        for (BrowserConnection device : devices) {
          JsonNode content = contentIn(viewWhere(device, view -> view.get("hints").asInt() == now));
          drawn = drawn == null ? nameOfTheFirstOutline() : drawn;
          assertThat(content.get("solution").isNull()).isTrue();
          assertThat(content.toString()).doesNotContain("\"" + drawn + "\"");
          for (int hint = 0; hint < hints.size(); hint++) {
            assertThat(content.get(hints.get(hint)).isNull())
                .as("%s with %d hints", hints.get(hint), now)
                .isEqualTo(hint >= now);
          }
        }
        if (shown < hints.size()) {
          time.advanceBy(Duration.ofSeconds(10));
        }
      }

      ben.actInRound("ANSWER", drawn, null);

      JsonNode found = contentIn(viewWhere(ben, view -> view.get("solution").isObject()));
      assertThat(found.get("solution").get("name").asString()).isEqualTo(drawn);
      for (BrowserConnection device : List.of(anna, screen)) {
        JsonNode content = contentIn(viewWhere(device, view -> !view.get("solvers").isEmpty()));
        assertThat(content.get("solution").isNull()).isTrue();
        assertThat(content.get("solvers").get(0).get("points").asInt()).isEqualTo(1);
      }
    }
  }

  /** The outlines of a round are marked in the order in which they come. */
  private String nameOfTheFirstOutline() {
    return jdbc.sql(
            """
            SELECT content ->> 'name' FROM outline_entries
            JOIN outline_usage ON entry_id = id ORDER BY outline_usage.ctid LIMIT 1
            """)
        .query(String.class)
        .single();
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.get("match").get("round").get("content");
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!isRunning(view) || !wanted.test(contentIn(view))) {
      view = device.nextView();
    }
    return view;
  }

  private static boolean isRunning(JsonNode view) {
    JsonNode round = view.get("match") == null ? null : view.get("match").get("round");
    return round != null && !round.isNull() && round.hasNonNull("content");
  }
}

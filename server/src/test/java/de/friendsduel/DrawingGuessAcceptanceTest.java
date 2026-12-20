package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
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
class DrawingGuessAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"picturesPerTeam":2,"pack":null,"packName":null,"difficulty":null,"secondsToDraw":80,"ownTeamSeconds":30,
       "points":10}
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
  void theRoomAdminAddsDrawingWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("drawingGuess");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void anOwnTeamTimeTooCloseToTheTimeToDrawIsRejectedWithTheReason() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addPlaylistEntry("drawingGuess");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"picturesPerTeam":2,"pack":null,"packName":null,"difficulty":null,"secondsToDraw":80,
           "ownTeamSeconds":75,"points":10}
          """);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo(
              "Die Zeit nur fürs eigene Team muss mindestens 10 Sekunden kürzer sein als die"
                  + " Zeit zum Zeichnen.");
    }
  }

  @Test
  void annaDrawsLiveBenGuessesWrongThenRightAndTeamRedScores() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("drawingGuess");
      anna.startEveningPastTheCard();

      JsonNode forAnna = viewWhere(anna, phaseIs("PREPARING"));
      String term = contentIn(forAnna).get("term").asString();
      assertThat(contentIn(forAnna).get("drawer").asString()).isEqualTo("Anna");
      JsonNode forBen = viewWhere(ben, phaseIs("PREPARING"));
      assertThat(contentIn(forBen).get("term").isNull()).isTrue();
      assertThat(contentIn(forBen).toString()).doesNotContain(term);
      assertThat(contentIn(viewWhere(screen, phaseIs("PREPARING"))).toString())
          .doesNotContain(term);

      anna.actInRound("DRAW", null, 1);
      viewWhere(anna, phaseIs("DRAWING"));
      viewWhere(ben, phaseIs("DRAWING"));
      viewWhere(carla, phaseIs("DRAWING"));
      viewWhere(screen, phaseIs("DRAWING"));
      anna.actInRound("DRAW", "1:2:0a0b0c0d", null);

      for (BrowserConnection device : new BrowserConnection[] {ben, screen}) {
        JsonNode effect = device.nextMessageOfType("roundEffect");
        assertThat(effect.get("effect").get("type").asString()).isEqualTo("stroke");
        assertThat(effect.get("effect").get("piece").asString()).isEqualTo("1:2:0a0b0c0d");
      }
      carla.actInRound("ANSWER", term, null);
      assertThat(carla.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");

      time.advanceBy(Duration.ofSeconds(20));
      ben.actInRound("ANSWER", "Zzzzzz", null);
      JsonNode withGuess = viewWhere(carla, view -> contentIn(view).get("guesses").size() == 1);
      assertThat(contentIn(withGuess).get("strokes").get(0).asString()).isEqualTo("1:2:0a0b0c0d");
      assertThat(contentIn(withGuess).get("guesses").get(0).get("text").asString())
          .isEqualTo("Zzzzzz");
      ben.actInRound("ANSWER", term, null);

      JsonNode reveal = viewWhere(carla, phaseIs("REVEALING"));
      assertThat(contentIn(reveal).get("term").asString()).isEqualTo(term);
      assertThat(contentIn(reveal).get("result").get("guesser").asString()).isEqualTo("Ben");
      assertThat(contentIn(reveal).get("result").get("points").asInt()).isEqualTo(8);
      assertThat(contentIn(reveal).get("redPoints").asInt()).isEqualTo(8);
      assertThat(jdbc.sql("SELECT count(*) FROM drawing_usage").query(Integer.class).single())
          .isEqualTo(8);
    }
  }

  private static Predicate<JsonNode> phaseIs(String phase) {
    return view -> {
      JsonNode round = view.get("match") == null ? null : view.get("match").get("round");
      return round != null
          && !round.isNull()
          && round.get("content") != null
          && phase.equals(round.get("content").get("phase").asString());
    };
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.get("match").get("round").get("content");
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

package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.test-round.enabled=true",
      "friendsduel.intro.enabled=false",
      "friendsduel.site-admin.secret=" + GameRatingAcceptanceTest.SECRET
    })
class GameRatingAcceptanceTest {

  static final String SECRET = "ein-langes-geheimnis";

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void theStarsOfThePlayersReachTheAdminAreaAndTheTimeEndsTheRating() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "BLUE");
      tv.watchRoom(code);
      anna.send("{\"type\":\"setRatingSettings\",\"ratings\":{\"asked\":true,\"seconds\":10}}");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      ben.nextViewIn("ROUND");
      ben.buzz();

      JsonNode asked = cleo.nextViewIn("RESULT").get("rating");
      assertThat(asked.get("roundType").asString()).isEqualTo("testRound");
      assertThat(asked.get("endsAt").asLong() - asked.get("startedAt").asLong()).isEqualTo(10_000);
      assertThat(tv.nextViewIn("RESULT").get("rating").isNull()).isTrue();

      ben.send("{\"type\":\"rateGame\",\"stars\":4}");
      ben.nextViewWhere(BrowserSees::noRatingInTheResult);
      anna.send("{\"type\":\"rateGame\",\"stars\":5}");
      anna.nextViewWhere(BrowserSees::noRatingInTheResult);

      time.advanceBy(Duration.ofSeconds(10));
      cleo.nextViewWhere(BrowserSees::noRatingInTheResult);
      cleo.send("{\"type\":\"rateGame\",\"stars\":1}");
      assertThat(cleo.nextRejection().get("message").asString())
          .isEqualTo("Gerade kannst du kein Spiel bewerten.");

      siteAdmin.signInAsSiteAdmin(SECRET);
      JsonNode games = siteAdmin.showSiteSettings().get("games");
      JsonNode rated = game("testRound", games);
      assertThat(rated.get("averageRating").asDouble()).isEqualTo(4.5);
      assertThat(rated.get("ratings").asInt()).isEqualTo(2);
      assertThat(game("surveyBoard", games).get("averageRating").isNull()).isTrue();
    }
  }

  private static JsonNode game(String id, JsonNode games) {
    return games
        .valueStream()
        .filter(game -> game.get("id").asString().equals(id))
        .findFirst()
        .orElseThrow();
  }

  private static final class BrowserSees {

    static boolean noRatingInTheResult(JsonNode view) {
      return view.get("phase").asString().equals("RESULT") && view.get("rating").isNull();
    }
  }
}

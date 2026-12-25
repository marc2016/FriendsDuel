package de.friendsduel;

import static de.friendsduel.RoomViews.contentOfRoundIn;
import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.TmdbSettings;
import java.time.Duration;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class PosterRoundUnreachableTmdbAcceptanceTest {

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  private static final FakeTmdb TMDB = FakeTmdb.start();

  @DynamicPropertySource
  static void unreachableTmdb(DynamicPropertyRegistry properties) {
    TMDB.offerPopular(FakeTmdb.movies(1, 20));
    TMDB.switchTo(FakeTmdb.Mode.UNREACHABLE);
    properties.add("friendsduel.tmdb.api-key", () -> "test-key");
    properties.add("friendsduel.tmdb.api-url", TMDB::apiUrl);
    properties.add("friendsduel.tmdb.image-url", TMDB::imageUrl);
  }

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @Test
  void whileTmdbIsUnreachableEveryoneSeesTheHintAndTheRoundEndsAfterAFewSecondsWithoutPoints()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("posterRound", TmdbSettings.JSON);
      anna.startEveningPastTheCard();

      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        assertThat(contentOfRoundIn(device.nextViewOfARound()).get("phase").asString())
            .isEqualTo("unavailable");
      }
      time.advanceBy(Duration.ofSeconds(5));

      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        JsonNode result = device.nextView();
        assertThat(result.get("phase").asString()).isEqualTo("RESULT");
        assertThat(pointsOf(result, "RED")).isZero();
        assertThat(pointsOf(result, "BLUE")).isZero();
      }
    }
  }
}

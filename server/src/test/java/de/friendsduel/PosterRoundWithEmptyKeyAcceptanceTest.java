package de.friendsduel;

import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class PosterRoundWithEmptyKeyAcceptanceTest {

  private static final FakeTmdb TMDB = FakeTmdb.start();

  @DynamicPropertySource
  static void tmdbWithEmptyKey(DynamicPropertyRegistry properties) {
    properties.add("friendsduel.tmdb.api-key", () -> "");
    properties.add("friendsduel.tmdb.api-url", TMDB::apiUrl);
    properties.add("friendsduel.tmdb.image-url", TMDB::imageUrl);
  }

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  @LocalServerPort private int port;

  @Test
  void withAnEmptyTmdbKeyMoviePostersAreMissingFromTheSelectionAndTheServerNeverCallsTmdb()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna")))
          .doesNotContain("posterRound");
      assertThat(TMDB.discoverQueries()).isEmpty();
    }
  }
}

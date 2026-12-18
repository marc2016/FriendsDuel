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
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class PosterRoundWithoutKeyAcceptanceTest {

  private static final FakeTmdb TMDB = FakeTmdb.start();

  @DynamicPropertySource
  static void tmdbWithoutKey(DynamicPropertyRegistry properties) {
    properties.add("friendsduel.tmdb.api-url", TMDB::apiUrl);
    properties.add("friendsduel.tmdb.image-url", TMDB::imageUrl);
  }

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  @LocalServerPort private int port;

  @Test
  void withoutATmdbKeyMoviePostersAreMissingFromTheSelectionAndTheServerNeverCallsTmdb()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna")))
          .doesNotContain("posterRound");
      assertThat(TMDB.discoverQueries()).isEmpty();
    }
  }

  @Test
  void withoutATmdbKeyMoviePostersStayInTheViewWithTheReasonWhyTheyAreNotOffered()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode posterRound =
          anna.openRoomSeeingView("Anna")
              .get("roundTypes")
              .valueStream()
              .filter(roundType -> roundType.get("id").asString().equals("posterRound"))
              .findFirst()
              .orElseThrow();

      assertThat(posterRound.get("name").asString()).isEqualTo("Filmplakate");
      assertThat(posterRound.get("offered").asBoolean()).isFalse();
      assertThat(posterRound.get("notOfferedReason").asString())
          .isEqualTo("Braucht einen TMDB-Schlüssel im Admin-Bereich.");
    }
  }
}

package de.friendsduel;

import static de.friendsduel.RoomViews.contentOfRoundIn;
import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static de.friendsduel.RoomViews.tmdbPostersOfferedIn;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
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
  void withoutATmdbKeyTmdbPostersCannotBeChosenAndTheServerNeverCallsTmdb() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      assertThat(tmdbPostersOfferedIn(anna.openRoomSeeingView("Anna"))).isFalse();
      assertThat(TMDB.discoverQueries()).isEmpty();
    }
  }

  @Test
  void withoutATmdbKeyMoviePostersPlayWithOurOwnPostersAndTheServerNeverCallsTmdb()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      JsonNode lobby = anna.openRoomSeeingView("Anna");
      assertThat(offeredRoundTypesIn(lobby)).contains("posterRound");
      ben.joinRoom(lobby.get("code").asString(), "Ben", "BLUE");
      anna.addPlaylistEntry("posterRound");

      anna.startEveningPastTheCard();

      JsonNode round = contentOfRoundIn(anna.nextViewOfARound());
      assertThat(round.get("phase").asString()).isEqualTo("revealing");
      assertThat(round.get("posterCount").asInt()).isEqualTo(5);
      assertThat(round.get("fromTmdb").asBoolean()).isFalse();
      HttpResponse<byte[]> image =
          HttpClient.newHttpClient()
              .send(
                  HttpRequest.newBuilder(
                          URI.create("http://localhost:" + port + round.get("imageUrl").asString()))
                      .build(),
                  HttpResponse.BodyHandlers.ofByteArray());
      assertThat(image.statusCode()).isEqualTo(200);
      assertThat(TMDB.discoverQueries()).isEmpty();
      assertThat(TMDB.imageRequests()).isEmpty();
    }
  }
}

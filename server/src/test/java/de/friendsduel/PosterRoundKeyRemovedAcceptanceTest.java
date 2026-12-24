package de.friendsduel;

import static de.friendsduel.RoomViews.contentOfRoundIn;
import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.TmdbSettings;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;

// Every scenario starts with the key, without its removal saved by an earlier one.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.site-admin.secret=" + PosterRoundKeyRemovedAcceptanceTest.SECRET)
class PosterRoundKeyRemovedAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  private static final int PAGES_PER_SELECTION = 3;
  private static final int FULL_LOAD = MovieSelection.all().size() * PAGES_PER_SELECTION;
  private static final FakeTmdb TMDB = FakeTmdb.start();

  private static final String FIVE_POSTERS_WITHOUT_HELP =
      """
      {"posterCount":5,"reveal":"PIXELS","secondsUntilSharp":30,"help":false,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"POPULAR","decade":null,"genre":null}
      """;
  private static final String RIGHT_TITLE = "Zurück in die Zukunft";
  private static final Duration STAGE = Duration.ofSeconds(3);
  private static final Duration RESOLUTION = Duration.ofSeconds(5);
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  @DynamicPropertySource
  static void tmdbWithKeyAndMoviesOfTheSameTitleWithTextlessPosters(
      DynamicPropertyRegistry properties) {
    var movies = new ArrayList<FakeTmdb.Movie>();
    for (int id = 1; id <= 20; id++) {
      movies.add(
          new FakeTmdb.Movie(id, RIGHT_TITLE, "Back to the Future", "/poster-" + id + ".jpg"));
      TMDB.offerPosters(id, List.of(new FakeTmdb.Poster("/textless-" + id + ".jpg", null, 5.0)));
    }
    TMDB.offerPopular(movies);
    properties.add("friendsduel.tmdb.api-key", () -> FakeTmdb.ACCEPTED_KEY);
    properties.add("friendsduel.tmdb.api-url", TMDB::apiUrl);
    properties.add("friendsduel.tmdb.image-url", TMDB::imageUrl);
  }

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  private static int loadedServers;

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @BeforeEach
  void awaitTheMoviesOfThisServer() {
    int loads = ++loadedServers;
    await().until(() -> TMDB.discoverQueries().size() == loads * FULL_LOAD);
  }

  @Test
  void aMoviePostersEntryAddedBeforeTheKeyWasRemovedShowsEveryoneTheHintAndEndsWithoutPoints()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("posterRound", TmdbSettings.JSON);
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.skipEverythingSoFar();
      siteAdmin.removeTmdbApiKey();
      int apiRequests = apiRequests();
      int imageRequests = TMDB.imageRequests().size();

      anna.startEveningPastTheCard();

      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        assertThat(contentOfRoundIn(device.nextViewOfARound()).get("phase").asString())
            .isEqualTo("unavailable");
      }
      time.advanceBy(Duration.ofSeconds(5));
      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        JsonNode result = device.nextViewIn("RESULT");
        assertThat(pointsOf(result, "RED")).isZero();
        assertThat(pointsOf(result, "BLUE")).isZero();
      }
      assertThat(apiRequests()).isEqualTo(apiRequests);
      assertThat(TMDB.imageRequests()).hasSize(imageRequests);
    }
  }

  @Test
  void aRoundRunningWhenTheKeyIsRemovedRevealsItsPostersOnWithImagesAndAwardsThePointsAsUsual()
      throws Exception {
    TMDB.withholdPosterImages(true);
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry("posterRound", FIVE_POSTERS_WITHOUT_HELP);
      siteAdmin.signInAsSiteAdmin(SECRET);
      int preloadedImages = TMDB.imageRequests().size() + 5;
      anna.startEveningPastTheCard();
      await().until(() -> TMDB.imageRequests().size() == preloadedImages);
      int points = solvedBy(anna, revealing(anna, 1, 0));
      time.advanceBy(RESOLUTION);
      time.advanceBy(STAGE);
      revealing(anna, 2, 1);
      siteAdmin.skipEverythingSoFar();

      siteAdmin.removeTmdbApiKey();

      TMDB.withholdPosterImages(false);
      int apiRequests = apiRequests();
      time.advanceBy(STAGE);
      JsonNode secondPoster = revealing(anna, 2, 2);
      assertThat(get(secondPoster.get("imageUrl").asString()).statusCode()).isEqualTo(200);
      assertThat(apiRequests()).isEqualTo(apiRequests);
      assertThat(TMDB.imageRequests().subList(preloadedImages, TMDB.imageRequests().size()))
          .singleElement()
          .satisfies(path -> assertThat(path).startsWith("/t/p/w500/poster-"));
      points += solvedBy(anna, secondPoster);
      for (int poster = 3; poster <= 5; poster++) {
        time.advanceBy(RESOLUTION);
        points += solvedBy(anna, revealing(anna, poster, 0));
      }
      time.advanceBy(RESOLUTION);

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(pointsOf(result, "RED")).isEqualTo(points);
      assertThat(pointsOf(result, "BLUE")).isZero();
    } finally {
      TMDB.withholdPosterImages(false);
    }
  }

  private static JsonNode revealing(BrowserConnection device, int posterNumber, int stage)
      throws Exception {
    JsonNode content = contentOfRoundIn(device.nextViewOfARound());
    while (!(content.get("phase").asString().equals("revealing")
        && content.get("posterNumber").asInt() == posterNumber
        && content.get("stage").asInt() == stage)) {
      content = contentOfRoundIn(device.nextViewOfARound());
    }
    return content;
  }

  private static JsonNode nextRoundContentIn(BrowserConnection device, String phase)
      throws Exception {
    JsonNode content = contentOfRoundIn(device.nextViewOfARound());
    while (!content.get("phase").asString().equals(phase)) {
      content = contentOfRoundIn(device.nextViewOfARound());
    }
    return content;
  }

  private static int solvedBy(BrowserConnection device, JsonNode revealing) throws Exception {
    device.buzz();
    device.nextViewOfARound();
    device.actInRound("ANSWER", RIGHT_TITLE, null);
    nextRoundContentIn(device, "resolved");
    return revealing.get("pointsNow").asInt();
  }

  private HttpResponse<byte[]> get(String path) throws Exception {
    return HTTP.send(
        HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build(),
        HttpResponse.BodyHandlers.ofByteArray());
  }

  private static int apiRequests() {
    return TMDB.discoverQueries().size()
        + TMDB.imagesQueries().size()
        + TMDB.authenticationRequests();
  }
}

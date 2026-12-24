package de.friendsduel;

import static de.friendsduel.RoomViews.contentOfRoundIn;
import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.TmdbSettings;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashSet;
import java.util.List;
import java.util.regex.Pattern;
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
class PosterRoundRevealAcceptanceTest {

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  private static final FakeTmdb TMDB = FakeTmdb.start();
  private static final String ONE_POSTER =
      """
      {"posterCount":1,"reveal":"PIXELS","secondsUntilSharp":30,"help":false,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"POPULAR","decade":null,"genre":null}
      """;
  // Ids, titles and poster paths of the offered movies all carry their id 900001 to 900020.
  private static final Pattern ANY_MOVIE =
      Pattern.compile("(?<![0-9])9000(0[1-9]|1[0-9]|20)(?![0-9])");
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  @DynamicPropertySource
  static void tmdbWithMovies(DynamicPropertyRegistry properties) {
    TMDB.offerPopular(FakeTmdb.movies(900001, 20));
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
  void aDeviceLoadsThePosterOfTheStageItWasSentButNoImageForAnAlteredAddress() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String imageUrl = imageUrlIn(roundOfAnnaAndBen(anna, ben));

      HttpResponse<byte[]> image = get(imageUrl);
      assertThat(image.statusCode()).isEqualTo(200);
      assertThat(image.headers().firstValue("Content-Type")).contains("image/jpeg");
      assertThat(image.headers().firstValue("Cache-Control")).contains("private, max-age=3600");
      assertThat(get(altered(imageUrl)).statusCode()).isEqualTo(404);
      assertThat(get("/poster-images/made-up").statusCode()).isEqualTo(404);
    }
  }

  @Test
  void whileTmdbDoesNotDeliverTheOriginalThePosterImageIsUnavailable() throws Exception {
    TMDB.withholdPosterImages(true);
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String imageUrl = imageUrlIn(roundOfAnnaAndBen(anna, ben));

      assertThat(get(imageUrl).statusCode()).isEqualTo(503);
    } finally {
      TMDB.withholdPosterImages(false);
    }
  }

  @Test
  void whenTheNextStageIsReachedTheScreenAndAllPhonesShowItAndTheLowerValueAtTheSameTime()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = roomOfAnnaAndBen(anna, ben);
      screen.watchRoom(code);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        assertThat(contentOfRoundIn(device.nextViewOfARound()).get("stage").asInt()).isZero();
      }

      time.advanceBy(Duration.ofSeconds(3));

      var imageUrls = new HashSet<String>();
      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        JsonNode content = contentOfRoundIn(device.nextView());
        assertThat(content.get("stage").asInt()).isEqualTo(1);
        assertThat(content.get("pointsNow").asInt()).isEqualTo(46);
        imageUrls.add(content.get("imageUrl").asString());
      }
      assertThat(imageUrls).hasSize(1);
    }
  }

  @Test
  void aPosterAtStageFourStaysThereDuringAMinuteOfPauseAndGoesOnWithTheRemainingTimeAfterwards()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundOfAnnaAndBen(anna, ben);
      revealStages(4);
      time.advanceBy(Duration.ofMillis(1_500));
      ben.skipEverythingSoFar();
      anna.pauseEvening();
      assertThat(contentOfRoundIn(ben.nextView()).get("stage").asInt()).isEqualTo(4);

      time.advanceBy(Duration.ofMinutes(1));
      ben.expectNoFurtherMessage();
      anna.resumeEvening();
      assertThat(contentOfRoundIn(ben.nextView()).get("stage").asInt()).isEqualTo(4);
      time.advanceBy(Duration.ofMillis(1_499));
      ben.expectNoFurtherMessage();
      time.advanceBy(Duration.ofMillis(1));

      assertThat(contentOfRoundIn(ben.nextView()).get("stage").asInt()).isEqualTo(5);
    }
  }

  @Test
  void noDeviceReceivesTitleOrMovieUntilTheUnsolvedPosterIsResolvedForEveryoneAndTheRoundEnds()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      await().until(() -> TMDB.discoverQueries().size() > 3);
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("posterRound", ONE_POSTER);
      anna.startEveningPastTheCard();
      anna.nextViewOfARound();

      revealStages(10);
      time.advanceBy(Duration.ofSeconds(10));

      var titles = new HashSet<String>();
      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        JsonNode resolved = nextViewInPhase(device, "resolved");
        List<String> beforeResolution =
            device.everythingReceived().subList(0, device.everythingReceived().size() - 1);
        assertThat(beforeResolution).noneMatch(message -> ANY_MOVIE.matcher(message).find());
        JsonNode solution = contentOfRoundIn(resolved).get("solution");
        assertThat(solution.get("title").asString()).startsWith("Film 9000");
        assertThat(contentOfRoundIn(resolved).get("stage").asInt()).isEqualTo(10);
        titles.add(solution.get("title").asString());
      }
      assertThat(titles).hasSize(1);
      time.advanceBy(Duration.ofSeconds(5));

      for (var device : new BrowserConnection[] {anna, ben, screen}) {
        JsonNode result = device.nextView();
        assertThat(result.get("phase").asString()).isEqualTo("RESULT");
        assertThat(pointsOf(result, "RED")).isZero();
        assertThat(pointsOf(result, "BLUE")).isZero();
      }
    }
  }

  private static JsonNode nextViewInPhase(BrowserConnection device, String phase) throws Exception {
    JsonNode view = device.nextViewOfARound();
    while (!contentOfRoundIn(view).get("phase").asString().equals(phase)) {
      view = device.nextViewOfARound();
    }
    return view;
  }

  private void revealStages(int stages) {
    for (int stage = 0; stage < stages; stage++) {
      time.advanceBy(Duration.ofSeconds(3));
    }
  }

  private String roomOfAnnaAndBen(BrowserConnection anna, BrowserConnection ben) throws Exception {
    await().until(() -> TMDB.discoverQueries().size() > 3);
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.addPlaylistEntry("posterRound", TmdbSettings.JSON);
    return code;
  }

  private JsonNode roundOfAnnaAndBen(BrowserConnection anna, BrowserConnection ben)
      throws Exception {
    roomOfAnnaAndBen(anna, ben);
    anna.startEveningPastTheCard();
    return anna.nextViewOfARound();
  }

  private static String imageUrlIn(JsonNode view) {
    return contentOfRoundIn(view).get("imageUrl").asString();
  }

  private static String altered(String imageUrl) {
    int middle = imageUrl.length() - 20;
    char replaced = imageUrl.charAt(middle) == 'A' ? 'B' : 'A';
    return imageUrl.substring(0, middle) + replaced + imageUrl.substring(middle + 1);
  }

  private HttpResponse<byte[]> get(String path) throws Exception {
    return HTTP.send(
        HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build(),
        HttpResponse.BodyHandlers.ofByteArray());
  }
}

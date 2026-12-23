package de.friendsduel;

import static de.friendsduel.RoomViews.contentOfRoundIn;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.round.posterround.FakeTmdb;
import java.time.Duration;
import java.util.List;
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
class PosterRoundHelpAcceptanceTest {

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  private static final FakeTmdb TMDB = FakeTmdb.start();
  private static final int WESTERN = 37;
  private static final int ALL_LISTS_LOADED = 75;
  private static final String ONE_WESTERN_WITH_HELP_FROM_SECOND_TWENTY =
      """
      {"posterCount":1,"reveal":"PIXELS","secondsUntilSharp":30,"help":true,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"GENRE","decade":null,"genre":"WESTERN"}
      """;
  private static final String RIGHT_TITLE = "Spiel mir das Lied vom Tod";
  private static final List<String> POPULAR_TITLES =
      List.of(
          "Der weiße Hai",
          "Zurück in die Zukunft",
          "Die Goonies",
          "Ghostbusters",
          "Gremlins",
          "Casablanca",
          "Vertigo",
          "Metropolis");

  @DynamicPropertySource
  static void tmdbWithOneWesternAndPopularMovies(DynamicPropertyRegistry properties) {
    TMDB.offerGenre(
        WESTERN,
        List.of(new FakeTmdb.Movie(1, RIGHT_TITLE, "C'era una volta il West", "/poster-1.jpg")));
    TMDB.offerPopular(
        POPULAR_TITLES.stream()
            .map(title -> {
              int id = 2 + POPULAR_TITLES.indexOf(title);
              return new FakeTmdb.Movie(id, title, title, "/poster-" + id + ".jpg");
            })
            .toList());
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
  void beforeSecondTwentyNoDeviceReceivesAnyTitleOfTheHelpThenEveryoneSeesFourDifferentTitles()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);

      revealFor(Duration.ofSeconds(20));

      for (var device : List.of(anna, ben, screen)) {
        JsonNode helped = nextViewWithOptions(device);
        assertThat(contentOfRoundIn(helped).get("stage").asInt()).isEqualTo(6);
        List<String> options = optionsIn(helped);
        assertThat(options).hasSize(4).doesNotHaveDuplicates().containsOnlyOnce(RIGHT_TITLE);
        assertThat(options)
            .allMatch(title -> title.equals(RIGHT_TITLE) || POPULAR_TITLES.contains(title));
        List<String> beforeHelp =
            device.everythingReceived().stream()
                .takeWhile(message -> !message.contains("\"options\":["))
                .toList();
        assertThat(beforeHelp).isNotEmpty();
        for (String title : options) {
          assertThat(beforeHelp).noneMatch(message -> message.contains(title));
        }
      }
    }
  }

  @Test
  void whileTheHelpIsVisibleAnnaBuzzesSendsTheRightTitleOfTheHelpAndHerTeamGetsFivePoints()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);
      revealFor(Duration.ofSeconds(20));
      assertThat(contentOfRoundIn(nextViewWithOptions(anna)).get("pointsNow").asInt()).isEqualTo(5);

      anna.buzz();
      nextViewInPhase(anna, "answering");
      anna.actInRound("ANSWER", RIGHT_TITLE, null);

      for (var device : List.of(anna, ben, screen)) {
        JsonNode resolved = contentOfRoundIn(nextViewInPhase(device, "resolved"));
        assertThat(resolved.get("solution").get("points").asInt()).isEqualTo(5);
        assertThat(resolved.get("scores").get("RED").asInt()).isEqualTo(5);
      }
    }
  }

  private void roundOfAnnaAndBenOnScreen(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection screen) throws Exception {
    await().until(() -> TMDB.discoverQueries().size() >= ALL_LISTS_LOADED);
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    screen.watchRoom(code);
    anna.addPlaylistEntry("posterRound", ONE_WESTERN_WITH_HELP_FROM_SECOND_TWENTY);
    anna.startEveningPastTheCard();
    anna.nextViewOfARound();
  }

  private void revealFor(Duration revealed) {
    for (Duration passed = Duration.ZERO;
        passed.compareTo(revealed) < 0;
        passed = passed.plusSeconds(1)) {
      time.advanceBy(Duration.ofSeconds(1));
    }
  }

  private static List<String> optionsIn(JsonNode view) {
    return contentOfRoundIn(view).get("options").valueStream().map(JsonNode::asString).toList();
  }

  private static JsonNode nextViewWithOptions(BrowserConnection device) throws Exception {
    JsonNode view = device.nextViewOfARound();
    while (contentOfRoundIn(view).get("options").isNull()) {
      view = device.nextViewOfARound();
    }
    return view;
  }

  private static JsonNode nextViewInPhase(BrowserConnection device, String phase) throws Exception {
    JsonNode view = device.nextViewOfARound();
    while (!contentOfRoundIn(view).get("phase").asString().equals(phase)) {
      view = device.nextViewOfARound();
    }
    return view;
  }
}

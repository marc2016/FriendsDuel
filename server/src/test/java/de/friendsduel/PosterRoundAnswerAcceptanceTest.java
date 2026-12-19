package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.contentOfRoundIn;
import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.round.posterround.FakeTmdb;
import java.time.Duration;
import java.util.ArrayList;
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
class PosterRoundAnswerAcceptanceTest {

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  private static final FakeTmdb TMDB = FakeTmdb.start();
  private static final String THREE_POSTERS_WITHOUT_HELP =
      """
      {"posterCount":3,"reveal":"PIXELS","secondsUntilSharp":30,"help":false,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"POPULAR","decade":null,"genre":null}
      """;
  private static final String RIGHT_TITLE = "Zurück in die Zukunft";

  @DynamicPropertySource
  static void tmdbWithMoviesOfTheSameTitle(DynamicPropertyRegistry properties) {
    var movies = new ArrayList<FakeTmdb.Movie>();
    for (int id = 1; id <= 20; id++) {
      movies.add(
          new FakeTmdb.Movie(id, RIGHT_TITLE, "Back to the Future", "/poster-" + id + ".jpg"));
    }
    TMDB.offerPopular(movies);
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
  void onlyTheFirstToBuzzMayTypeATitleEveryoneSeesWhoAnswersAndForHowLongAndThePosterStands()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);

      anna.buzz();

      for (var device : List.of(anna, ben, screen)) {
        JsonNode round = device.nextViewOfARound().get("match").get("round");
        assertThat(round.get("content").get("answering").asString()).isEqualTo("Anna");
        assertThat(round.get("deadline").asLong() - round.get("timeLimitStart").asLong())
            .isEqualTo(20_000);
      }
      ben.buzz();
      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      time.advanceBy(Duration.ofSeconds(19));
      ben.expectNoFurtherMessage();
    }
  }

  @Test
  void aTitleFromAnyoneButTheAnswererIsNotCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);
      anna.buzz();
      skipViews(1, anna, ben);
      screen.skipEverythingSoFar();

      ben.actInRound("ANSWER", RIGHT_TITLE, null);

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      screen.expectNoFurtherMessage();
    }
  }

  @Test
  void anEmptyOrOverlongTitleIsTurnedDownWithAMessageAndTheAnswererMayGoOnAnswering()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);
      anna.buzz();
      skipViews(1, anna, ben);
      screen.skipEverythingSoFar();

      anna.actInRound("ANSWER", "  ", null);
      JsonNode empty = anna.nextRejection();
      anna.actInRound("ANSWER", "x".repeat(101), null);
      JsonNode overlong = anna.nextRejection();

      assertThat(empty.get("message").asString()).isEqualTo("Bitte gib eine Antwort ein.");
      assertThat(overlong.get("message").asString()).isEqualTo("Die Antwort ist zu lang.");
      screen.expectNoFurtherMessage();
      anna.actInRound("ANSWER", RIGHT_TITLE, null);
      assertThat(contentOfRoundIn(screen.nextView()).get("phase").asString()).isEqualTo("resolved");
    }
  }

  @Test
  void aBuzzWhileTheEveningIsPausedIsNotCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);
      anna.pauseEvening();
      skipViews(1, anna, ben, screen);

      ben.buzz();

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      screen.expectNoFurtherMessage();
    }
  }

  @Test
  void aPlayerWhoJoinedDuringTheRoundSeesNoBuzzerAndMayNotBuzzUntilTheNextRound() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port);
        var clara = BrowserConnection.open(port)) {
      String code = roundOfAnnaAndBenOnScreen(anna, ben, screen);

      JsonNode viewOfClara = clara.joinRoom(code, "Clara", "RED");
      clara.buzz();

      assertThat(
              viewOfClara
                  .get("match")
                  .get("round")
                  .get("allowedActions")
                  .valueStream()
                  .map(JsonNode::asString))
          .doesNotContain("BUZZ");
      assertThat(clara.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
    }
  }

  @Test
  void eachRightTitleIsShownToEveryoneWithItsPointsAndAtTheEndEachTeamGetsItsSumTimesTheMultiplier()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundOfAnnaAndBenOnScreen(anna, ben, screen);

      solveAtStage(0, anna, List.of(anna, ben, screen));
      for (var device : List.of(anna, ben, screen)) {
        JsonNode resolved = contentOfRoundIn(nextViewInPhase(device, "resolved"));
        assertThat(resolved.get("stage").asInt()).isEqualTo(10);
        assertThat(resolved.get("solution").get("title").asString()).isEqualTo(RIGHT_TITLE);
        assertThat(resolved.get("solution").get("solvedBy").asString()).isEqualTo("Anna");
        assertThat(resolved.get("solution").get("team").asString()).isEqualTo("RED");
        assertThat(resolved.get("solution").get("points").asInt()).isEqualTo(50);
        assertThat(resolved.get("scores").get("RED").asInt()).isEqualTo(50);
      }
      time.advanceBy(Duration.ofSeconds(5));
      for (var device : List.of(anna, ben, screen)) {
        assertThat(
                contentOfRoundIn(nextViewInPhase(device, "revealing")).get("posterNumber").asInt())
            .isEqualTo(2);
      }
      solveAtStage(4, ben, List.of(anna, ben, screen));
      assertThat(
              contentOfRoundIn(nextViewInPhase(screen, "resolved"))
                  .get("scores")
                  .get("BLUE")
                  .asInt())
          .isEqualTo(34);
      time.advanceBy(Duration.ofSeconds(5));
      solveAtStage(10, anna, List.of(anna, ben, screen));
      assertThat(
              contentOfRoundIn(nextViewInPhase(screen, "resolved"))
                  .get("solution")
                  .get("points")
                  .asInt())
          .isEqualTo(10);
      time.advanceBy(Duration.ofSeconds(5));

      for (var device : List.of(anna, ben, screen)) {
        JsonNode result = device.nextView();
        while (!result.get("phase").asString().equals("RESULT")) {
          result = device.nextView();
        }
        assertThat(pointsOf(result, "RED")).isEqualTo(120);
        assertThat(pointsOf(result, "BLUE")).isEqualTo(68);
      }
    }
  }

  private void solveAtStage(int stage, BrowserConnection player, List<BrowserConnection> devices)
      throws Exception {
    for (int reached = 0; reached < stage; reached++) {
      time.advanceBy(Duration.ofSeconds(3));
    }
    for (var device : devices) {
      device.skipEverythingSoFar();
    }
    player.buzz();
    JsonNode answering = contentOfRoundIn(player.nextViewOfARound());
    assertThat(answering.get("stage").asInt()).isEqualTo(stage);
    player.actInRound("ANSWER", RIGHT_TITLE, null);
  }

  private static JsonNode nextViewInPhase(BrowserConnection device, String phase) throws Exception {
    JsonNode view = device.nextViewOfARound();
    while (!contentOfRoundIn(view).get("phase").asString().equals(phase)) {
      view = device.nextViewOfARound();
    }
    return view;
  }

  private String roundOfAnnaAndBenOnScreen(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection screen) throws Exception {
    await().until(() -> TMDB.discoverQueries().size() > 3);
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    screen.watchRoom(code);
    anna.addPlaylistEntry("posterRound", THREE_POSTERS_WITHOUT_HELP);
    anna.setMultiplier(0, 2);
    anna.startEveningPastTheCard();
    for (var device : List.of(anna, ben, screen)) {
      assertThat(contentOfRoundIn(device.nextViewOfARound()).get("stage").asInt()).isZero();
    }
    return code;
  }
}

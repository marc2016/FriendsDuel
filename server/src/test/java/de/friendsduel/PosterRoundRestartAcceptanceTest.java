package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.contentOfRoundIn;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.round.posterround.FakeTmdb;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import tools.jackson.databind.JsonNode;

class PosterRoundRestartAcceptanceTest {

  private static final String TWO_POSTERS_WITHOUT_HELP =
      """
      {"posterCount":2,"reveal":"PIXELS","secondsUntilSharp":30,"help":false,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"POPULAR","decade":null,"genre":null}
      """;
  private static final String RIGHT_TITLE = "Zurück in die Zukunft";

  private final TestDatabase database = TestDatabase.createFresh();
  private final FakeTmdb tmdb = FakeTmdb.start();

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void afterARestartTheSamePosterGoesOnAtTheSameStageWithTheSameLockedOutPlayerTitlesAndPoints()
      throws Exception {
    var movies = new ArrayList<FakeTmdb.Movie>();
    for (int id = 1; id <= 5; id++) {
      movies.add(
          new FakeTmdb.Movie(id, RIGHT_TITLE, "Back to the Future", "/poster-" + id + ".jpg"));
    }
    tmdb.offerPopular(movies);
    String code;
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      await().until(() -> tmdb.discoverQueries().size() > 3);
      code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry("posterRound", TWO_POSTERS_WITHOUT_HELP);
      anna.startEveningPastTheCard();
      anna.nextViewOfARound();
      anna.buzz();
      anna.nextViewOfARound();
      anna.actInRound("ANSWER", RIGHT_TITLE, null);
      anna.nextViewOfARound();
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(5));
      for (int stage = 1; stage <= 6; stage++) {
        timeBeforeTheRestart.advanceBy(Duration.ofSeconds(3));
      }
      ben.skipEverythingSoFar();
      ben.buzz();
      ben.nextViewOfARound();
      ben.actInRound("ANSWER", "Titanic", null);
      ben.nextViewOfARound();
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(1));
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofMinutes(5));
    try (var restarted = startServer(timeAfterTheRestart);
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted));
        var reloadedScreen = BrowserConnection.open(portOf(restarted))) {
      anna.returnToSeat(sessionKeyOfAnna);
      ben.returnToSeat(sessionKeyOfBen);
      JsonNode viewOfScreen = reloadedScreen.watchRoom(code);
      skipViews(2, anna);
      skipViews(1, ben);

      anna.resumeEvening();

      for (JsonNode view : List.of(anna.nextView(), ben.nextView(), viewOfScreen)) {
        JsonNode content = contentOfRoundIn(view);
        assertThat(content.get("phase").asString()).isEqualTo("revealing");
        assertThat(content.get("posterNumber").asInt()).isEqualTo(2);
        assertThat(content.get("stage").asInt()).isEqualTo(6);
        assertThat(content.get("lockedOut").valueStream().map(JsonNode::asString))
            .containsExactly("Ben");
        assertThat(content.get("wrongTitles").get(0).get("player").asString()).isEqualTo("Ben");
        assertThat(content.get("wrongTitles").get(0).get("text").asString()).isEqualTo("Titanic");
        assertThat(content.get("scores").get("RED").asInt()).isEqualTo(50);
      }
      ben.buzz();
      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      timeAfterTheRestart.advanceBy(Duration.ofMillis(1_999));
      anna.expectNoFurtherMessage();
      timeAfterTheRestart.advanceBy(Duration.ofMillis(1));
      assertThat(contentOfRoundIn(anna.nextView()).get("stage").asInt()).isEqualTo(7);
    }
  }

  private ConfigurableApplicationContext startServer(ArtificialTime time) {
    return new SpringApplicationBuilder(FriendsDuelApplication.class)
        .initializers(context ->
            ((GenericApplicationContext) context)
                .registerBean(
                    ArtificialTime.class, () -> time, definition -> definition.setPrimary(true)))
        .run(
            "--server.port=0",
            "--friendsduel.tmdb.api-key=test-key",
            "--friendsduel.tmdb.api-url=" + tmdb.apiUrl(),
            "--friendsduel.tmdb.image-url=" + tmdb.imageUrl(),
            "--spring.datasource.url=" + database.url(),
            "--spring.datasource.username=" + database.username(),
            "--spring.datasource.password=" + database.password());
  }

  private static int portOf(ConfigurableApplicationContext server) {
    return server.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
  }
}

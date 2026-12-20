package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import tools.jackson.databind.JsonNode;

class WhoAmIRestartAcceptanceTest {

  private static final Duration TWELVE_SECONDS = Duration.ofSeconds(12);

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void aVoteOnAnnasQuestionWithBensVoteGoesOnWith12SecondsAfterARestartAndResuming()
      throws Exception {
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    String sessionKeyOfCarla;
    String sessionKeyOfDirk;
    JsonNode beforeTheRestart;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server));
        var carla = BrowserConnection.open(portOf(server));
        var dirk = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      anna.addPlaylistEntry("whoAmI");
      anna.startEveningPastTheCard();
      ben.nextViewOfARound();
      anna.actInRound("ANSWER", "Bin ich ein Mensch?", null);
      viewWhere(
          ben, view -> contentIn(view).path("turn").path("phase").asString().equals("VOTING"));
      ben.actInRound("SUGGEST", null, 0);
      beforeTheRestart =
          contentIn(
              viewWhere(ben, view -> contentIn(view).path("ownVote").asString("").equals("YES")));
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(20).minus(TWELVE_SECONDS));
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();
      sessionKeyOfCarla = carla.sessionKey();
      sessionKeyOfDirk = dirk.sessionKey();

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofMinutes(5));
    try (var restarted = startServer(timeAfterTheRestart);
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted));
        var carla = BrowserConnection.open(portOf(restarted));
        var dirk = BrowserConnection.open(portOf(restarted))) {
      anna.returnToSeat(sessionKeyOfAnna);
      carla.returnToSeat(sessionKeyOfCarla);
      dirk.returnToSeat(sessionKeyOfDirk);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      assertThat(viewOfBen.get("match").get("pause").isNull()).isFalse();
      assertThat(contentIn(viewOfBen)).isEqualTo(beforeTheRestart);
      anna.resumeEvening();

      JsonNode resumed = viewWhere(ben, view -> view.get("match").get("pause").isNull());
      assertThat(remainingTimeIn(resumed)).isEqualTo(TWELVE_SECONDS);
      assertThat(contentIn(resumed).get("turn").get("voted").valueStream().map(JsonNode::asString))
          .containsExactly("Ben");
      ben.actInRound("SUGGEST", null, 1);
      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      carla.actInRound("SUGGEST", null, 0);
      dirk.actInRound("SUGGEST", null, 0);
      JsonNode answered =
          contentIn(viewWhere(ben, view -> contentIn(view).path("lastResult").isObject()));
      assertThat(answered.get("lastResult").get("entry").get("counts").get("yes").asInt())
          .isEqualTo(3);
    }
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.path("match").path("round").path("content");
  }

  private ConfigurableApplicationContext startServer(ArtificialTime time) {
    return new SpringApplicationBuilder(FriendsDuelApplication.class)
        .initializers(context ->
            ((GenericApplicationContext) context)
                .registerBean(
                    ArtificialTime.class, () -> time, definition -> definition.setPrimary(true)))
        .run(
            "--server.port=0",
            "--spring.datasource.url=" + database.url(),
            "--spring.datasource.username=" + database.username(),
            "--spring.datasource.password=" + database.password());
  }

  private static int portOf(ConfigurableApplicationContext server) {
    return server.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
  }
}

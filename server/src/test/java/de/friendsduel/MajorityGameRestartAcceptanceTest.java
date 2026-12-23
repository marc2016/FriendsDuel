package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import tools.jackson.databind.JsonNode;

class MajorityGameRestartAcceptanceTest {

  private static final String TWO_QUESTIONS =
      """
      {"questions":2,"pack":null,"packName":null,"secondsToAnswer":30,"points":12}
      """;
  private static final Duration REVEAL = Duration.ofSeconds(15);
  private static final Duration TWENTY_SECONDS = Duration.ofSeconds(20);

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void theSecondQuestionWithAnswersOfAnnaAndCarlaGoesOnWith20SecondsAfterARestartAndResuming()
      throws Exception {
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    String sessionKeyOfCarla;
    JsonNode beforeTheRestart;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server));
        var carla = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("majorityGame", TWO_QUESTIONS);
      anna.startEveningPastTheCard();
      ben.nextMessageOfType("roundStarted");
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      viewWhere(ben, view -> !contentIn(view).get("reveal").isNull());
      timeBeforeTheRestart.advanceBy(REVEAL);
      viewWhere(ben, view -> contentIn(view).get("questionNumber").asInt() == 2);
      anna.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Zwei", null);
      beforeTheRestart =
          contentIn(viewWhere(ben, view -> contentIn(view).get("answered").size() == 2));
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(30).minus(TWENTY_SECONDS));
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();
      sessionKeyOfCarla = carla.sessionKey();

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofMinutes(5));
    try (var restarted = startServer(timeAfterTheRestart);
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted));
        var carla = BrowserConnection.open(portOf(restarted))) {
      anna.returnToSeat(sessionKeyOfAnna);
      carla.returnToSeat(sessionKeyOfCarla);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      assertThat(viewOfBen.get("match").get("pause").isNull()).isFalse();
      assertThat(contentIn(viewOfBen)).isEqualTo(beforeTheRestart);
      assertThat(contentIn(viewOfBen).get("questionNumber").asInt()).isEqualTo(2);
      assertThat(contentIn(viewOfBen).get("roundPoints").get("RED").asInt()).isEqualTo(12);
      anna.resumeEvening();

      JsonNode resumed = viewWhere(ben, view -> view.get("match").get("pause").isNull());
      assertThat(remainingTimeIn(resumed)).isEqualTo(TWENTY_SECONDS);
      assertThat(contentIn(resumed).get("answered").valueStream().map(JsonNode::asString))
          .containsExactlyInAnyOrder("Anna", "Carla");
      anna.actInRound("ANSWER", "Zzzz Drei", null);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      ben.actInRound("ANSWER", "Zzzz Zwei", null);
      JsonNode reveal = contentIn(viewWhere(ben, view -> !contentIn(view).get("reveal").isNull()));
      assertThat(reveal.get("reveal").get("groups").get(0).get("members").size()).isEqualTo(3);
      assertThat(reveal.get("roundPoints").get("RED").asInt()).isEqualTo(24);
      assertThat(reveal.get("roundPoints").get("BLUE").asInt()).isEqualTo(24);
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
    return RoomViews.contentOfRoundIn(view);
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

package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import tools.jackson.databind.JsonNode;

class DrawingGuessRestartAcceptanceTest {

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void aDrawingWithItsStrokesAndGuessesGoesOnWith50SecondsAfterARestartAndResuming()
      throws Exception {
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    String sessionKeyOfCarla;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server));
        var carla = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("drawingGuess");
      anna.startEveningPastTheCard();
      viewWhere(anna, view -> contentIn(view).path("phase").asString("").equals("PREPARING"));
      anna.actInRound("DRAW", null, 1);
      viewWhere(ben, view -> contentIn(view).path("phase").asString("").equals("DRAWING"));
      ben.actInRound("ANSWER", "Zzzzzz", null);
      viewWhere(ben, view -> contentIn(view).path("guesses").size() == 1);
      anna.actInRound("DRAW", "1:2:0a0b0c0d", null);
      anna.actInRound("DRAW", "1:2:0e0f", null);
      ben.nextMessageOfType("roundEffect");
      ben.nextMessageOfType("roundEffect");
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(30));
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
      assertThat(contentIn(viewOfBen).get("strokes").get(0).asString())
          .isEqualTo("1:2:0a0b0c0d0e0f");
      assertThat(contentIn(viewOfBen).get("guesses").get(0).get("text").asString())
          .isEqualTo("Zzzzzz");
      anna.resumeEvening();

      JsonNode resumed = viewWhere(ben, view -> view.get("match").get("pause").isNull());
      assertThat(remainingTimeIn(resumed)).isEqualTo(Duration.ofSeconds(50));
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

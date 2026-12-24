package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import tools.jackson.databind.JsonNode;

class WordRoundRestartAcceptanceTest {

  private static final Duration SHOWING = Duration.ofSeconds(8);
  private static final Duration THIRTY_SECONDS = Duration.ofSeconds(30);

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void theSecondTurnWithFieldsOfAnnaAndCarlaGoesOnWithTheSameLetterAnd30SecondsAfterARestart()
      throws Exception {
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    String sessionKeyOfCarla;
    JsonNode beforeTheRestart;
    String letter;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server));
        var carla = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("wordRound");
      anna.startEveningPastTheCard();
      String firstLetter = contentIn(ben.nextViewOfARound()).get("letter").asString();
      anna.actInRound("SUGGEST", firstLetter + "qqq", 0);
      viewWhere(ben, view -> filledFieldsIn(view) == 1);
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(90));
      viewWhere(ben, view -> contentIn(view).get("phase").asString().equals("checking"));
      for (var device : new BrowserConnection[] {anna, ben, carla}) {
        device.actInRound("SUGGEST", "fertig", null);
      }
      viewWhere(ben, view -> contentIn(view).get("phase").asString().equals("showing"));
      timeBeforeTheRestart.advanceBy(SHOWING);
      letter =
          contentIn(viewWhere(ben, view -> contentIn(view).get("turnNumber").asInt() == 2))
              .get("letter")
              .asString();
      anna.actInRound("SUGGEST", letter + "aaa", 0);
      carla.actInRound("SUGGEST", letter + "ooo", 1);
      beforeTheRestart = contentIn(viewWhere(ben, view -> filledFieldsIn(view) == 2));
      timeBeforeTheRestart.advanceBy(Duration.ofSeconds(90).minus(THIRTY_SECONDS));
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
      JsonNode viewOfAnna = anna.returnToSeat(sessionKeyOfAnna);
      JsonNode viewOfCarla = carla.returnToSeat(sessionKeyOfCarla);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      assertThat(viewOfBen.get("match").get("pause").isNull()).isFalse();
      assertThat(contentIn(viewOfBen)).isEqualTo(beforeTheRestart);
      assertThat(contentIn(viewOfBen).get("roundPoints").get("RED").asInt()).isEqualTo(10);
      assertThat(contentIn(viewOfAnna).get("ownSheet").get(0).asString()).isEqualTo(letter + "aaa");
      assertThat(contentIn(viewOfCarla).get("ownSheet").get(1).asString())
          .isEqualTo(letter + "ooo");
      anna.resumeEvening();

      JsonNode resumed = viewWhere(ben, view -> view.get("match").get("pause").isNull());
      assertThat(contentIn(resumed).get("turnNumber").asInt()).isEqualTo(2);
      assertThat(contentIn(resumed).get("letter").asString()).isEqualTo(letter);
      assertThat(remainingTimeIn(resumed)).isEqualTo(THIRTY_SECONDS);
    }
  }

  private static int filledFieldsIn(JsonNode view) {
    return contentIn(view)
        .get("players")
        .valueStream()
        .mapToInt(player -> player.get("filled").asInt())
        .sum();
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

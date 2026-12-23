package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * The reaction round in a room, with the parts of the round contract it needs: the clock sync, the
 * signal time in the view of the round and the duration the device measured. Anna and Ben play for
 * Red, Carla and Dirk for Blue.
 */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class ReactionRoundAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String ONE_HEAT =
      """
      {"heats":1,"points":10}
      """;
  private static final String THREE_HEATS =
      """
      {"heats":3,"points":10}
      """;

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @Test
  void theServerAnswersAClockSyncAtOnceWithItsTime() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.send(
          """
          {"type":"syncClock","deviceTime":1234.5}
          """);

      JsonNode answer = anna.nextMessageOfType("clockSynced");
      assertThat(answer.get("deviceTime").asDouble()).isEqualTo(1234.5);
      assertThat(answer.get("serverTime").asLong()).isEqualTo(time.instant().toEpochMilli());
    }
  }

  @Test
  void theRoomAdminAddsAReactionRoundWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode lobby = anna.openRoomSeeingView("Anna");
      assertThat(RoomViews.offeredRoundTypesIn(lobby)).contains("reactionRound");

      anna.addPlaylistEntry("reactionRound");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree("{\"heats\":5,\"points\":10}"));
    }
  }

  @Test
  void aSlowConnectionCostsNoTimeAndNobodySawAnotherPressBefore() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = roomOfFour(anna, ben, carla, dirk);
      screen.watchRoom(code);
      anna.addPlaylistEntry("reactionRound", ONE_HEAT);
      anna.setMultiplier(0, 2);
      startEvening(anna, ben, carla, dirk);

      JsonNode waiting = viewWhere(screen, view -> "ROUND".equals(view.get("phase").asString()));
      long signalAt = waiting.get("match").get("round").get("signalAt").asLong();
      assertThat(waiting.get("match").get("round").get("deadline").isNull()).isTrue();
      assertThat(signalAt - waiting.get("serverTime").asLong()).isBetween(2_000L, 7_000L);
      time.advanceBy(Duration.ofMillis(signalAt - time.instant().toEpochMilli() + 300));

      for (var other : List.of(ben, carla, dirk, screen)) {
        other.lastMessageOnceQuiet();
      }
      press(anna, 263);
      JsonNode annasOwn = anna.nextView();
      assertThat(contentIn(annasOwn).get("ownPress").asInt()).isEqualTo(263);
      // Anna's press changes nothing the others see, so they get no new view at all.
      for (var other : List.of(ben, carla, dirk, screen)) {
        other.expectNoFurtherMessage();
      }
      press(ben, -400);
      press(dirk, 3200);
      press(carla, 230);

      JsonNode result = contentIn(viewWhere(screen, view -> hasResult(view))).get("result");
      assertThat(result.get("ranking").findValuesAsString("nickname"))
          .containsExactly("Carla", "Anna", "Ben", "Dirk");
      assertThat(result.get("ranking").findValuesAsString("outcome"))
          .containsExactly("TIME", "TIME", "FALSE_START", "NO_TIME");
      assertThat(result.get("points").get("BLUE").asInt()).isEqualTo(10);
      time.advanceBy(Duration.ofSeconds(6));

      JsonNode end = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(end, "BLUE")).isEqualTo(20);
      assertThat(RoomViews.pointsOf(end, "RED")).isZero();
    }
  }

  @Test
  void withoutAPressTheHeatIsScoredFiveSecondsAfterTheSignal() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      long signalAt = startRound(anna, ben, carla, dirk, THREE_HEATS);
      time.advanceBy(Duration.ofMillis(signalAt - time.instant().toEpochMilli() + 200));
      press(anna, 200);
      press(ben, 210);
      press(carla, 220);

      // Only her own press changes what Anna sees.
      BrowserConnection.skipViews(1, anna);
      time.advanceBy(Duration.ofMillis(4_799));
      anna.expectNoFurtherMessage();
      time.advanceBy(Duration.ofMillis(1));

      JsonNode result = contentIn(viewWhere(anna, view -> hasResult(view))).get("result");
      assertThat(result.get("ranking").get(3).get("outcome").asString()).isEqualTo("NO_TIME");
      time.advanceBy(Duration.ofSeconds(6));

      JsonNode second = viewWhere(anna, view -> contentIn(view).path("heatNumber").asInt() == 2);
      assertThat(contentIn(second).get("phase").asString()).isEqualTo("waiting");
      assertThat(contentIn(second).get("roundPoints").get("RED").asInt()).isEqualTo(10);
      assertThat(second.get("match").get("round").get("signalAt").asLong())
          .isGreaterThan(time.instant().toEpochMilli());
    }
  }

  @Test
  void pausedBeforeTheSignalItComesAfterTheRestOfTheWait() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      long signalAt = startRound(anna, ben, carla, dirk, ONE_HEAT);
      long rest = signalAt - time.instant().toEpochMilli() - 1_000;
      time.advanceBy(Duration.ofSeconds(1));

      anna.pauseEvening();
      JsonNode paused = viewWhere(anna, view -> !view.get("match").get("pause").isNull());
      assertThat(paused.get("match").get("round").get("signalAt").isNull()).isTrue();
      press(anna, -100);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      time.advanceBy(Duration.ofMinutes(1));
      anna.resumeEvening();

      JsonNode resumed = viewWhere(anna, view -> view.get("match").get("pause").isNull());
      assertThat(resumed.get("match").get("round").get("signalAt").asLong())
          .isEqualTo(time.instant().toEpochMilli() + rest);
    }
  }

  @Test
  void pausedAfterTheSignalAPressMeasuredBeforeStillCounts() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      long signalAt = startRound(anna, ben, carla, dirk, ONE_HEAT);
      time.advanceBy(Duration.ofMillis(signalAt - time.instant().toEpochMilli() + 400));
      anna.pauseEvening();
      viewWhere(anna, view -> !view.get("match").get("pause").isNull());
      time.advanceBy(Duration.ofMinutes(2));
      anna.resumeEvening();
      viewWhere(anna, view -> view.get("match").get("pause").isNull());

      press(carla, 240);
      // The press must have reached the round before the heat runs out.
      viewWhere(carla, view -> contentIn(view).path("ownPress").asInt() == 240);
      time.advanceBy(Duration.ofMillis(4_600));

      JsonNode result = contentIn(viewWhere(anna, view -> hasResult(view))).get("result");
      assertThat(result.get("ranking").get(0).get("nickname").asString()).isEqualTo("Carla");
      assertThat(result.get("ranking").get(0).get("millis").asInt()).isEqualTo(240);
    }
  }

  @Test
  void whenTheLastMissingPlayerIsRemovedTheHeatIsScored() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      long signalAt = startRound(anna, ben, carla, dirk, ONE_HEAT);
      time.advanceBy(Duration.ofMillis(signalAt - time.instant().toEpochMilli() + 300));
      press(anna, 300);
      press(ben, 310);
      press(carla, 320);

      anna.removePlayer("Dirk");

      JsonNode result = contentIn(viewWhere(anna, view -> hasResult(view))).get("result");
      assertThat(result.get("ranking").findValuesAsString("nickname"))
          .containsExactly("Anna", "Ben", "Carla");
    }
  }

  @Test
  void aPressWithoutDurationIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startRound(anna, ben, carla, dirk, ONE_HEAT);

      anna.buzz();

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Bitte drücke den Knopf der Runde.");
    }
  }

  private long startRound(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection carla,
      BrowserConnection dirk,
      String settings)
      throws Exception {
    roomOfFour(anna, ben, carla, dirk);
    anna.addPlaylistEntry("reactionRound", settings);
    anna.startEveningPastTheCard();
    JsonNode waiting = viewWhere(anna, view -> "ROUND".equals(view.get("phase").asString()));
    for (var device : List.of(anna, ben, carla, dirk)) {
      device.nextMessageOfType("roundStarted");
    }
    return waiting.get("match").get("round").get("signalAt").asLong();
  }

  private static void press(BrowserConnection device, int millis) throws Exception {
    device.send(
        """
        {"type":"actInRound","action":"BUZZ","durationMillis":%d}
        """
            .formatted(millis));
  }

  private static String roomOfFour(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection carla,
      BrowserConnection dirk)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "RED");
    carla.joinRoom(code, "Carla", "BLUE");
    dirk.joinRoom(code, "Dirk", "BLUE");
    return code;
  }

  private static void startEvening(BrowserConnection admin, BrowserConnection... others)
      throws Exception {
    admin.startEveningPastTheCard();
    admin.nextMessageOfType("roundStarted");
    for (var device : others) {
      device.nextMessageOfType("roundStarted");
    }
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static boolean hasResult(JsonNode view) {
    JsonNode result = contentIn(view).path("result");
    return !result.isMissingNode() && !result.isNull();
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }
}

package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.function.Predicate;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** The estimation duel in a room: Anna and Ben play for Red, Carla and Dirk for Blue. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class EstimationDuelAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"questions":5,"pack":null,"packName":null,"secondsToEstimate":30,"points":10,"bullseyeBonus":5}
      """;
  private static final String ONE_QUESTION =
      """
      {"questions":1,"pack":null,"packName":null,"secondsToEstimate":30,"points":10,"bullseyeBonus":5}
      """;
  private static final String THREE_QUESTIONS =
      """
      {"questions":3,"pack":null,"packName":null,"secondsToEstimate":30,"points":10,"bullseyeBonus":5}
      """;
  private static final String ZUGSPITZE = "est-de-0001";
  private static final Duration REVEAL = Duration.ofSeconds(12);
  private static final Duration TWELVE_SECONDS = Duration.ofSeconds(12);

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
  @Autowired private JdbcClient jdbc;

  @AfterEach
  void enableAllQuestionsAgain() {
    jdbc.sql("UPDATE estimation_questions SET enabled = true").update();
  }

  @Test
  void theRoomAdminAddsAnEstimationDuelWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode lobby = anna.openRoomSeeingView("Anna");
      assertThat(RoomViews.offeredRoundTypesIn(lobby)).contains("estimationDuel");

      anna.addPlaylistEntry("estimationDuel");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("estimationDuel");
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void withoutSelectableQuestionsTheDuelIsNotOfferedButAnEntryInThePlaylistStays()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("estimationDuel");
      anna.nextView();
      jdbc.sql("UPDATE estimation_questions SET enabled = false").update();

      JsonNode view = ben.joinRoom(code, "Ben", "BLUE");

      assertThat(RoomViews.offeredRoundTypesIn(view)).doesNotContain("estimationDuel");
      assertThat(view.get("playlist").findValuesAsString("roundType"))
          .containsExactly("estimationDuel");
    }
  }

  @Test
  void anUnknownPackIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addPlaylistEntry("estimationDuel");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"questions":3,"pack":"mond","packName":"Mond","secondsToEstimate":30,"points":10,"bullseyeBonus":5}
          """);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Dieses Paket gibt es im Katalog nicht.");
    }
  }

  @Test
  void fourPlayersEstimateTheClosestWinsAndNobodySawAnotherNumberBefore() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = roomOfAnnaAndBenInRedAndCarlaAndDirkInBlue(anna, ben, carla, dirk);
      screen.watchRoom(code);
      onlyQuestion(ZUGSPITZE);
      anna.addPlaylistEntry("estimationDuel", ONE_QUESTION);
      anna.setMultiplier(0, 2);
      startEvening(anna, ben, carla, dirk);

      anna.actInRound("ANSWER", "4.711", null);
      for (var other : List.of(ben, carla, dirk, screen)) {
        JsonNode view =
            viewWhere(
                other,
                seen ->
                    !seen.path("match").path("round").path("content").path("estimated").isEmpty());
        assertThat(contentIn(view).get("estimated").valueStream().map(JsonNode::asString))
            .containsExactly("Anna");
        assertThat(contentIn(view).get("ownEstimate").isNull()).isTrue();
        // The random key of the seat may contain any number by chance.
        String everything =
            String.join("\n", other.everythingReceived())
                .replaceAll("\"sessionKey\":\"[^\"]*\"", "");
        assertThat(everything)
            .doesNotContain("4711")
            .doesNotContain("2962")
            .doesNotContain("Kartographie");
      }
      JsonNode annasOwn =
          viewWhere(
              anna,
              seen ->
                  !seen.path("match").path("round").path("content").path("estimated").isEmpty());
      assertThat(contentIn(annasOwn).get("ownEstimate").asLong()).isEqualTo(4711);

      ben.actInRound("ANSWER", "3000", null);
      carla.actInRound("ANSWER", "1 500", null);
      dirk.actInRound("ANSWER", "2962", null);

      JsonNode reveal = contentIn(viewWhere(screen, view -> isRevealed(view))).get("reveal");
      assertThat(reveal.get("answer").asLong()).isEqualTo(2962);
      assertThat(reveal.get("source").asString()).contains("Kartographie");
      assertThat(reveal.get("estimates").findValuesAsString("nickname"))
          .containsExactly("Dirk", "Ben", "Carla", "Anna");
      assertThat(reveal.get("estimates").get(0).get("bullseye").asBoolean()).isTrue();
      assertThat(reveal.get("points").get("BLUE").asInt()).isEqualTo(15);
      time.advanceBy(REVEAL);

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isZero();
      assertThat(RoomViews.pointsOf(result, "BLUE")).isEqualTo(30);
    }
  }

  @Test
  void aSecondEstimateIsRejectedAndTheFirstStays() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startDuel(anna, ben, carla, dirk, ONE_QUESTION);

      anna.actInRound("ANSWER", "800", null);
      viewWhere(anna, view -> !contentIn(view).path("estimated").isEmpty());
      anna.actInRound("ANSWER", "900", null);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      ben.actInRound("ANSWER", "1", null);
      JsonNode view =
          viewWhere(
              ben,
              seen ->
                  seen.path("match").path("round").path("content").path("estimated").size() == 2);
      assertThat(contentIn(view).get("ownEstimate").asLong()).isEqualTo(1);
    }
  }

  @Test
  void textThatIsNotAWholeNumberIsRejectedAndAnnaMayStillEstimate() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startDuel(anna, ben, carla, dirk, ONE_QUESTION);

      anna.actInRound("ANSWER", "etwa 2000", null);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Bitte gib eine ganze Zahl ein.");
      anna.actInRound("ANSWER", "1.000.000.000.000", null);
      assertThat(anna.nextRejection().get("message").asString()).isEqualTo("Die Zahl ist zu groß.");
      anna.actInRound("ANSWER", "2.400", null);

      JsonNode view =
          viewWhere(
              anna,
              seen ->
                  !seen.path("match").path("round").path("content").path("estimated").isEmpty());
      assertThat(contentIn(view).get("ownEstimate").asLong()).isEqualTo(2400);
    }
  }

  @Test
  void annasEstimateWhileTheRoomAdminHasPausedIsRejectedAndTwelveSecondsRemain() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startDuel(anna, ben, carla, dirk, ONE_QUESTION);
      time.advanceBy(Duration.ofSeconds(30).minus(TWELVE_SECONDS));

      anna.pauseEvening();
      viewWhere(anna, view -> !view.get("match").get("pause").isNull());
      anna.actInRound("ANSWER", "800", null);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      time.advanceBy(Duration.ofMinutes(5));
      anna.resumeEvening();

      JsonNode resumed = viewWhere(anna, view -> view.get("match").get("pause").isNull());
      assertThat(remainingTimeIn(resumed)).isEqualTo(TWELVE_SECONDS);
      assertThat(contentIn(resumed).get("estimated")).isEmpty();
    }
  }

  @Test
  void whenTheRoomAdminRemovesDirkTheLastMissingPlayerTheRevealBegins() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startDuel(anna, ben, carla, dirk, ONE_QUESTION);
      anna.actInRound("ANSWER", "800", null);
      ben.actInRound("ANSWER", "3000", null);
      carla.actInRound("ANSWER", "1500", null);

      anna.removePlayer("Dirk");

      JsonNode reveal = contentIn(viewWhere(anna, view -> isRevealed(view))).get("reveal");
      assertThat(reveal.get("estimates").findValuesAsString("nickname"))
          .containsExactly("Ben", "Carla", "Anna");
      assertThat(reveal.get("points").get("RED").asInt()).isEqualTo(10);
    }
  }

  @Test
  void whenDirkIsRemovedDuringTheFirstRevealTheSecondRevealBeginsOnceTheOthersEstimated()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startDuel(anna, ben, carla, dirk, THREE_QUESTIONS);
      for (var device : List.of(anna, ben, carla, dirk)) {
        device.actInRound("ANSWER", "1", null);
      }
      viewWhere(anna, view -> isRevealed(view));

      anna.removePlayer("Dirk");
      time.advanceBy(REVEAL);
      viewWhere(
          anna,
          view ->
              view.path("match").path("round").path("content").path("questionNumber").asInt() == 2);
      for (var device : List.of(anna, ben, carla)) {
        device.actInRound("ANSWER", "1", null);
      }

      JsonNode secondRevealView = viewWhere(anna, view -> isRevealed(view));
      JsonNode secondReveal = contentIn(secondRevealView);
      assertThat(secondReveal.get("questionNumber").asInt()).isEqualTo(2);
      assertThat(secondReveal.get("roundPoints").get("RED").asInt()).isEqualTo(20);
      assertThat(secondReveal.get("roundPoints").get("BLUE").asInt()).isEqualTo(20);
      assertThat(RoomViews.pointsOf(secondRevealView, "RED")).isZero();
    }
  }

  @Test
  void fritzJoiningRedDuringTheRoundMayNotEstimateButPlaysInTheNextRound() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var fritz = BrowserConnection.open(port)) {
      String code = roomOfAnnaAndBenInRedAndCarlaAndDirkInBlue(anna, ben, carla, dirk);
      anna.addPlaylistEntry("estimationDuel", ONE_QUESTION);
      anna.addPlaylistEntry("estimationDuel", ONE_QUESTION);
      startEvening(anna, ben, carla, dirk);

      fritz.joinRoom(code, "Fritz", "RED");
      fritz.actInRound("ANSWER", "5", null);
      assertThat(fritz.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      for (var device : List.of(anna, ben, carla, dirk)) {
        device.actInRound("ANSWER", "5", null);
      }
      JsonNode reveal = contentIn(viewWhere(anna, view -> isRevealed(view)));
      assertThat(reveal.get("players").findValuesAsString("nickname")).doesNotContain("Fritz");
      time.advanceBy(REVEAL);
      viewWhere(anna, view -> view.get("phase").asString().equals("ROUND_BREAK"));

      anna.startNextRound();
      viewWhere(fritz, view -> view.get("match").get("round").get("number").asInt() == 2);
      fritz.actInRound("ANSWER", "5", null);

      JsonNode afterFritz =
          contentIn(viewWhere(anna, view -> !contentIn(view).path("estimated").isEmpty()));
      assertThat(afterFritz.get("players").findValuesAsString("nickname")).contains("Fritz");
      assertThat(afterFritz.get("estimated").valueStream().map(JsonNode::asString))
          .containsExactly("Fritz");
    }
  }

  @Test
  void aRoundStartingWithoutSelectableQuestionsEndsAtOnceWithoutPoints() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("estimationDuel");
      viewWhere(anna, view -> !view.get("playlist").isEmpty());
      jdbc.sql("UPDATE estimation_questions SET enabled = false").update();

      anna.startEveningPastTheCard();

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isZero();
      assertThat(RoomViews.pointsOf(result, "BLUE")).isZero();
    }
  }

  private void onlyQuestion(String id) {
    jdbc.sql("UPDATE estimation_questions SET enabled = (id = :id)").param("id", id).update();
  }

  private void startDuel(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection carla,
      BrowserConnection dirk,
      String settings)
      throws Exception {
    roomOfAnnaAndBenInRedAndCarlaAndDirkInBlue(anna, ben, carla, dirk);
    jdbc.sql("UPDATE estimation_questions SET enabled = (id IN (:ids))")
        .param(
            "ids",
            settings.equals(ONE_QUESTION)
                ? List.of(ZUGSPITZE)
                : List.of(ZUGSPITZE, "est-de-0002", "est-de-0003"))
        .update();
    anna.addPlaylistEntry("estimationDuel", settings);
    startEvening(anna, ben, carla, dirk);
  }

  private static String roomOfAnnaAndBenInRedAndCarlaAndDirkInBlue(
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

  private static boolean isRevealed(JsonNode view) {
    JsonNode reveal = view.path("match").path("round").path("content").path("reveal");
    return !reveal.isMissingNode() && !reveal.isNull();
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }
}

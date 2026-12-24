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

/** Bots in a room: the room admin brings them in, and the server plays them. */
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class BotAcceptanceTest {

  private static final String ONE_QUESTION =
      """
      {"questions":1,"pack":null,"packName":null,"secondsToEstimate":30,"points":10,"bullseyeBonus":5}
      """;
  private static final String ZUGSPITZE = "est-de-0001";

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
  void theRoomAdminBringsInABotThatJoinsTheSmallerTeamWithARobotFigure() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addBot("HARD", null);

      JsonNode view = anna.nextView();
      JsonNode bot = RoomViews.playerIn(view, "Byte");
      assertThat(bot.get("bot").asString()).isEqualTo("HARD");
      assertThat(bot.get("connected").asBoolean()).isTrue();
      assertThat(bot.get("admin").asBoolean()).isFalse();
      assertThat(bot.get("avatar").get("build").asString()).isEqualTo("ROBOT");
      assertThat(RoomViews.nicknamesIn(RoomViews.teamOf(view, "BLUE"))).containsExactly("Byte");
      assertThat(RoomViews.playerIn(view, "Anna").get("bot").isNull()).isTrue();
    }
  }

  @Test
  void theRoomAdminBringsInAsManyBotsAsThereArePlacesAndRemovesThemAgain() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.setMaxPlayers(3);
      anna.nextView();

      anna.addBot("EASY", "RED");
      anna.nextView();
      anna.addBot("MEDIUM", "RED");
      JsonNode full = anna.nextView();
      anna.addBot("EASY", "BLUE");

      assertThat(RoomViews.nicknamesIn(RoomViews.teamOf(full, "RED")))
          .containsExactly("Anna", "Byte", "Pixel");
      assertThat(anna.nextRejection().get("message").asString()).isEqualTo("Der Raum ist voll.");

      anna.removePlayer("Byte");
      assertThat(RoomViews.nicknamesIn(RoomViews.teamOf(anna.nextView(), "RED")))
          .containsExactly("Anna", "Pixel");
    }
  }

  @Test
  void onlyTheRoomAdminBringsInBots() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");

      ben.addBot("EASY", null);

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
    }
  }

  @Test
  void aBotEstimatesAgainstAPlayerAndCountsForNoProfile() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addBot("MEDIUM", "BLUE");
      anna.nextView();
      jdbc.sql("UPDATE estimation_questions SET enabled = (id = :id)")
          .param("id", ZUGSPITZE)
          .update();
      anna.addPlaylistEntry("estimationDuel", ONE_QUESTION);
      anna.nextView();
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      anna.actInRound("ANSWER", "2900", null);
      time.advanceBy(Duration.ofSeconds(29));

      JsonNode revealed =
          viewWhere(
              anna,
              view ->
                  !RoomViews.contentOfRoundIn(view).path("reveal").isMissingNode()
                      && !RoomViews.contentOfRoundIn(view).path("reveal").isNull());
      assertThat(RoomViews.contentOfRoundIn(revealed).get("reveal").toString())
          .contains("Byte")
          .contains("Anna");

      time.advanceBy(Duration.ofSeconds(30));
      viewWhere(anna, view -> "RESULT".equals(view.path("phase").asString()));
      List<String> counted =
          jdbc.sql(
                  """
                  SELECT p.nickname FROM evening_players p JOIN evenings e ON e.id = p.evening_id
                  WHERE e.room_code = :code
                  """)
              .param("code", code)
              .query(String.class)
              .list();
      assertThat(counted).containsExactly("Anna");
    }
  }

  @Test
  void aBotSitsOutARoundItCannotPlayAndTheRoundStillEnds() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addBot("HARD", "BLUE");
      anna.nextView();
      anna.addTestRound(10);
      JsonNode lobby = anna.nextView();
      assertThat(botsCanPlay(lobby, "testRound")).isFalse();
      assertThat(botsCanPlay(lobby, "estimationDuel")).isTrue();
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      time.advanceBy(Duration.ofSeconds(5));
      anna.buzz();

      JsonNode result = viewWhere(anna, view -> "RESULT".equals(view.path("phase").asString()));
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(10);
    }
  }

  @Test
  void aBotPlaysASurveyBoardAgainstAnIdlePlayerToTheEnd() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addBot("HARD", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("surveyBoard");
      anna.nextView();
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      playUntilTheResult(anna);

      assertThat(String.join("\n", anna.everythingReceived()))
          .contains("\"type\":\"buzzed\",\"player\":\"Byte\"");
    }
  }

  @Test
  void aBotAnswersInMajorityGameAgainstAnIdlePlayerToTheEnd() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addBot("EASY", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("majorityGame");
      anna.nextView();
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      playUntilTheResult(anna);

      assertThat(String.join("\n", anna.everythingReceived()))
          .contains("\"type\":\"answered\",\"player\":\"Byte\"");
    }
  }

  @Test
  void aBotSeeksAPlayerWhoNeverMovesAndHidesItself() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addBot("HARD", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("hideAndSeek", "{\"hideSeconds\":15,\"seekSeconds\":30,\"points\":10}");
      anna.nextView();
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      playTickByTickUntilTheResult(anna);

      assertThat(String.join("\n", anna.everythingReceived()))
          .contains("\"type\":\"hiderCaught\",\"player\":\"Anna\",\"by\":\"Byte\"");
    }
  }

  private void playUntilTheResult(BrowserConnection device) throws Exception {
    for (int step = 0; step < 1000; step++) {
      time.advanceBy(Duration.ofSeconds(1));
      if (device.sawViewInPhaseSoFar("RESULT")) {
        return;
      }
    }
    throw new AssertionError("the evening did not reach its result");
  }

  // The artificial time runs what is due only once per step. In steps of a second a game with
  // twenty
  // ticks a second would skip nearly all moves of its bots.
  private void playTickByTickUntilTheResult(BrowserConnection device) throws Exception {
    for (int second = 0; second < 200; second++) {
      for (int tick = 0; tick < 20; tick++) {
        time.advanceBy(Duration.ofMillis(50));
      }
      if (device.sawViewInPhaseSoFar("RESULT")) {
        return;
      }
    }
    throw new AssertionError("the evening did not reach its result");
  }

  private static boolean botsCanPlay(JsonNode view, String roundType) {
    for (JsonNode type : view.get("roundTypes")) {
      if (type.get("id").asString().equals(roundType)) {
        return type.get("botsCanPlay").asBoolean();
      }
    }
    throw new AssertionError("no round type " + roundType);
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }
}

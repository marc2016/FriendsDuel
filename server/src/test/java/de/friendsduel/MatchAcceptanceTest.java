package de.friendsduel;

import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class MatchAcceptanceTest {

  private static final Duration TEST_ROUND_TIME_LIMIT = Duration.ofSeconds(20);

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void roomAdminStartsTheEveningWithoutIntroAndEveryoneSeesTheCardOfTheFirstRoundAtZero()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.nextMessage();
      ben.nextMessage();

      anna.startEvening();

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND_BREAK");
        assertThat(view.get("match").get("round").isNull()).isTrue();
        assertThat(view.get("match").get("upcoming").get("number").asInt()).isEqualTo(1);
        assertThat(view.get("match").get("upcoming").get("roundType").asString())
            .isEqualTo("testRound");
        assertThat(pointsOf(view, "RED")).isZero();
        assertThat(pointsOf(view, "BLUE")).isZero();
      }
    }
  }

  @Test
  void onTheCardOfTheFirstRoundEveryoneSeesWhoHasAcceptedAndWhoNot() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dennis = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      carla.joinRoom(code, "Carla", "RED");
      dennis.joinRoom(code, "Dennis", "BLUE");
      anna.addTestRound(10);
      anna.startEvening();
      anna.nextViewIn("ROUND_BREAK");

      anna.acceptAnnouncement();
      ben.acceptAnnouncement();
      carla.acceptAnnouncement();

      for (var device : new BrowserConnection[] {anna, ben, carla, dennis}) {
        JsonNode view =
            device.nextViewWhere(each -> each.path("match").path("accepted").size() == 3);
        assertThat(view.get("phase").asString()).isEqualTo("ROUND_BREAK");
        assertThat(view.get("match").get("accepted").valueStream().map(JsonNode::asString))
            .containsExactlyInAnyOrder("Anna", "Ben", "Carla");
      }
    }
  }

  @Test
  void eveningWithAnEmptyPlaylistDoesNotStartAndTheRoomAdminLearnsThatARoundIsNeeded()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      anna.startEvening();

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Für den Abend ist mindestens eine Runde nötig.");
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("phase").asString()).isEqualTo("LOBBY");
    }
  }

  @Test
  void playerWithoutTheRoleRoomAdminCannotStartTheEvening() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      ben.nextMessage();

      ben.startEvening();

      JsonNode reply = ben.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Raum-Admin.");
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("phase").asString()).isEqualTo("LOBBY");
    }
  }

  @Test
  void eveningWithATeamWithoutAConnectedPlayerDoesNotStartAndTheRoomAdminLearnsWhichTeamNeedsOne()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      ben.loseConnection();
      anna.nextMessage();
      anna.addTestRound(10);
      anna.nextMessage();

      anna.startEveningPastTheCard();

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Team Blau braucht noch einen verbundenen Spieler.");
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("phase").asString()).isEqualTo("LOBBY");
    }
  }

  @Test
  void playlistChangeByTheRoomAdminAfterTheStartIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.nextMessage();
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      anna.addTestRound(30);

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Während des Abends lässt sich die Playlist nicht ändern.");
    }
  }

  @Test
  void whenTwoPlayersOfDifferentTeamsBuzzShortlyAfterEachOtherOnlyTheTeamOfTheFirstGetsThePoints()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      anna.buzz();
      ben.buzz();

      JsonNode viewOfAnna = anna.nextMessage();
      JsonNode viewOfBen = ben.nextMessage();
      String first =
          viewOfAnna.get("match").get("round").get("content").get("firstBuzzer").asString();
      String teamOfFirst = first.equals("Anna") ? "RED" : "BLUE";
      String otherTeam = first.equals("Anna") ? "BLUE" : "RED";
      for (JsonNode view : new JsonNode[] {viewOfAnna, viewOfBen}) {
        assertThat(view.get("match").get("round").get("content").get("firstBuzzer").asString())
            .isEqualTo(first);
        assertThat(pointsOf(view, teamOfFirst)).isEqualTo(30);
        assertThat(pointsOf(view, otherTeam)).isZero();
        assertThat(view.get("phase").asString()).isEqualTo("RESULT");
      }
    }
  }

  @Test
  void whenNobodyBuzzesTheRoundEndsWithoutPointsOnceItsTimeIsUp() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      time.advanceBy(TEST_ROUND_TIME_LIMIT);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(view.get("phase").asString()).isEqualTo("RESULT");
        assertThat(pointsOf(view, "RED")).isZero();
        assertThat(pointsOf(view, "BLUE")).isZero();
      }
    }
  }

  @Test
  void everyDeviceIsToldTheEndOfTheTimeLimitTogetherWithTheServerTimeToCountDownFrom()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.nextMessage();
      ben.nextMessage();
      Instant start = time.instant();

      anna.startEveningPastTheCard();

      for (JsonNode view : new JsonNode[] {anna.nextViewOfARound(), ben.nextViewOfARound()}) {
        assertThat(view.get("serverTime").asLong()).isEqualTo(start.toEpochMilli());
        assertThat(view.get("match").get("round").get("deadline").asLong())
            .isEqualTo(start.plus(TEST_ROUND_TIME_LIMIT).toEpochMilli());
        assertThat(view.get("match").get("round").get("timeLimitStart").asLong())
            .isEqualTo(start.toEpochMilli());
      }
    }
  }

  @Test
  void roundShowsWhichRoundOfHowManyRunsWithItsMultiplierWhoIsAtTurnAndWhatTheViewerMayDo()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.setMultiplier(0, 2);
      anna.nextMessage();
      anna.nextMessage();
      ben.nextMessage();
      ben.nextMessage();

      anna.startEveningPastTheCard();

      for (JsonNode view : new JsonNode[] {anna.nextViewOfARound(), ben.nextViewOfARound()}) {
        JsonNode round = view.get("match").get("round");
        assertThat(round.get("count").asInt()).isEqualTo(1);
        assertThat(round.get("multiplier").asInt()).isEqualTo(2);
        assertThat(round.get("atTurn").valueStream().map(JsonNode::asString))
            .containsExactly("Anna", "Ben");
        assertThat(round.get("allowedActions").valueStream().map(JsonNode::asString))
            .containsExactly("BUZZ");
      }
    }
  }

  @Test
  void everyoneOfTheRoundIsAtTurnEvenWhileAPlayerWhoJoinedDuringTheRoundCannotAct()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(10, anna, ben);

      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "BLUE");

      JsonNode round = viewOfCleo.get("match").get("round");
      assertThat(round.get("atTurn").valueStream().map(JsonNode::asString))
          .containsExactly("Anna", "Ben");
      assertThat(round.get("everyoneAtTurn").asBoolean()).isTrue();
    }
  }

  @Test
  void whenTheLastRoundEndsWithOneTeamAheadEveryoneSeesTheFinalScoreAndThatTeamAsWinner()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      anna.buzz();

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(view.get("phase").asString()).isEqualTo("RESULT");
        assertThat(pointsOf(view, "RED")).isEqualTo(30);
        assertThat(pointsOf(view, "BLUE")).isZero();
        assertThat(view.get("match").get("winner").asString()).isEqualTo("RED");
      }
    }
  }

  @Test
  void whenTheLastRoundEndsWithBothTeamsEqualEveryoneSeesTheFinalScoreAndADraw() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      time.advanceBy(TEST_ROUND_TIME_LIMIT);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(view.get("phase").asString()).isEqualTo("RESULT");
        assertThat(pointsOf(view, "RED")).isZero();
        assertThat(pointsOf(view, "BLUE")).isZero();
        assertThat(view.get("match").get("winner").isNull()).isTrue();
      }
    }
  }

  @Test
  void afterTheViewOfABuzzEveryDeviceIsToldWhoBuzzedAsAShowMoment() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      anna.buzz();

      for (var device : new BrowserConnection[] {anna, ben}) {
        assertThat(device.nextMessage().get("type").asString()).isEqualTo("roomView");
        JsonNode effect = device.nextMessage();
        assertThat(effect.get("type").asString()).isEqualTo("roundEffect");
        assertThat(effect.get("roundType").asString()).isEqualTo("testRound");
        assertThat(effect.get("effect").get("type").asString()).isEqualTo("buzzed");
        assertThat(effect.get("effect").get("player").asString()).isEqualTo("Anna");
      }
    }
  }

  @Test
  void whenATeamScoresEveryDeviceIsToldItsNewScoreAsAShowMoment() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      anna.buzz();

      for (var device : new BrowserConnection[] {anna, ben}) {
        device.nextMessage();
        device.nextMessage();
        JsonNode effect = device.nextMessage();
        assertThat(effect.get("type").asString()).isEqualTo("scoreChanged");
        assertThat(effect.get("team").asString()).isEqualTo("RED");
        assertThat(effect.get("points").asInt()).isEqualTo(30);
      }
    }
  }

  @Test
  void acceptingWhileARoundRunsIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(30, anna, ben);

      ben.acceptAnnouncement();

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Gerade ist keine Rundenpause.");
    }
  }

  private static String startEveningOfAnnaInRedAndBenInBlueWithATestRoundOf(
      int points, BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    anna.addTestRound(points);
    anna.nextMessage();
    ben.nextMessage();
    anna.startEveningPastTheCard();
    anna.nextMessageOfType("roundStarted");
    ben.nextMessageOfType("roundStarted");
    return code;
  }
}

package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.pointsOf;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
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
class PauseAcceptanceTest {

  private static final Duration TEST_ROUND_TIME_LIMIT = Duration.ofSeconds(20);
  private static final Duration TWELVE_SECONDS = Duration.ofSeconds(12);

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
  void
      whenTheRoomAdminPausesWithTwelveSecondsLeftAndResumesLaterTheTimeLimitGoesOnWithTwelveSeconds()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundOfAnnaInRedAndBenInBlue(anna, ben);
      time.advanceBy(TEST_ROUND_TIME_LIMIT.minus(TWELVE_SECONDS));

      anna.pauseEvening();
      skipViews(1, anna, ben);
      time.advanceBy(Duration.ofMinutes(5));
      anna.resumeEvening();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(remainingTimeIn(view)).isEqualTo(TWELVE_SECONDS);
      }
    }
  }

  @Test
  void aBuzzWhileTheRoomAdminHasPausedTheEveningDoesNotCountAndThePlayerSeesThatTheGameIsPaused()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.pauseEvening();
      anna.nextView();
      JsonNode pausedViewOfBen = ben.nextView();

      ben.buzz();

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      assertThat(pausedViewOfBen.get("match").get("pause").isNull()).isFalse();
      anna.resumeEvening();
      JsonNode viewAfterwards = ben.nextView();
      assertThat(viewAfterwards.get("phase").asString()).isEqualTo("ROUND");
      assertThat(pointsOf(viewAfterwards, "BLUE")).isZero();
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotResumeAndTheGameStaysPaused() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.pauseEvening();
      skipViews(1, anna, ben);

      ben.resumeEvening();

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.buzz();
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
    }
  }

  @Test
  void aVisitorWithAValidNicknameWhoJoinsWhileTheEveningIsPausedIsAPlayerAndSeesThePausedGame()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = roundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.pauseEvening();
      skipViews(1, anna, ben);

      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "BLUE");

      assertThat(nicknamesIn(teamOf(viewOfCleo, "BLUE"))).containsExactly("Ben", "Cleo");
      assertThat(selfIn(viewOfCleo)).isEqualTo("Cleo");
      assertThat(viewOfCleo.get("phase").asString()).isEqualTo("ROUND");
      assertThat(viewOfCleo.get("match").get("pause").isNull()).isFalse();
    }
  }

  @Test
  void
      whenTheOnlyConnectedPlayerOfATeamLosesTheConnectionTheGamePausesByItselfAndEveryoneSeesThatATeamIsMissing()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      roundOfAnnaAndCleoInRedAndBenInBlue(anna, ben, cleo);
      time.advanceBy(TEST_ROUND_TIME_LIMIT.minus(TWELVE_SECONDS));

      ben.loseConnection();

      for (JsonNode view : new JsonNode[] {anna.nextView(), cleo.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.at("/match/pause/missingTeams").valueStream())
            .map(JsonNode::asString)
            .containsExactly("BLUE");
      }
      time.advanceBy(Duration.ofMinutes(5));
      anna.resumeEvening();
      assertThat(remainingTimeIn(cleo.nextView())).isEqualTo(TWELVE_SECONDS);
    }
  }

  @Test
  void aGamePausedByTheRoomAdminNamesATeamThatGoesMissingAfterwardsButNotAsTheReasonForThePause()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.pauseEvening();
      skipViews(1, anna, ben);

      ben.loseConnection();

      JsonNode pause = anna.nextView().get("match").get("pause");
      assertThat(pause.get("missingTeams").valueStream().map(JsonNode::asString))
          .containsExactly("BLUE");
      assertThat(pause.get("forMissingTeam").asBoolean()).isFalse();
    }
  }

  @Test
  void whenAPlayerOfTheMissingTeamIsConnectedAgainTheGameStaysPausedUntilTheRoomAdminResumes()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      roundOfAnnaInRedAndBenInBlue(anna, ben);
      ben.loseConnection();
      anna.nextView();

      JsonNode viewOfBenAgain = benAgain.returnToSeat(ben.sessionKey());

      for (JsonNode view : new JsonNode[] {anna.nextView(), viewOfBenAgain}) {
        assertThat(view.get("match").get("pause").isNull()).isFalse();
        assertThat(view.at("/match/pause/missingTeams").valueStream()).isEmpty();
      }
      anna.resumeEvening();
      assertThat(benAgain.nextView().get("match").get("pause").isNull()).isTrue();
    }
  }

  @Test
  void
      whenTheRoomAdminResumesAfterThePlayerOfTheMissingTeamIsBackTheGameGoesOnWithTheRemainingTime()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      roundOfAnnaInRedAndBenInBlue(anna, ben);
      time.advanceBy(TEST_ROUND_TIME_LIMIT.minus(TWELVE_SECONDS));
      ben.loseConnection();
      anna.nextView();
      time.advanceBy(Duration.ofMinutes(1));
      benAgain.returnToSeat(ben.sessionKey());
      anna.nextView();

      anna.resumeEvening();

      for (JsonNode view : new JsonNode[] {anna.nextView(), benAgain.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("pause").isNull()).isTrue();
        assertThat(remainingTimeIn(view)).isEqualTo(TWELVE_SECONDS);
      }
    }
  }

  @Test
  void
      whenTheRoomAdminResumesDespiteTheMissingTeamTheGameGoesOnAndDoesNotPauseAgainForTheSameReason()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      roundOfAnnaAndCleoInRedAndBenInBlue(anna, ben, cleo);
      ben.loseConnection();
      skipViews(1, anna, cleo);

      anna.resumeEvening();

      for (JsonNode view : new JsonNode[] {anna.nextView(), cleo.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("pause").isNull()).isTrue();
      }
      cleo.loseConnection();
      JsonNode viewAfterCleoLeft = anna.nextView();
      assertThat(viewAfterCleoLeft.get("match").get("pause").isNull()).isTrue();
    }
  }

  @Test
  void
      whenTheRoomAdminResumesTheRoundBreakWithoutTheMissingTeamWhileEveryConnectedPlayerIsReadyTheNextRoundBegins()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.addTestRound(10);
      skipViews(2, anna, ben);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);
      anna.buzz();
      skipViews(1, anna, ben);
      anna.acceptAnnouncement();
      skipViews(1, anna, ben);
      ben.loseConnection();
      anna.nextView();

      anna.resumeEvening();

      JsonNode view = anna.nextView();
      assertThat(view.get("phase").asString()).isEqualTo("ROUND");
      assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
    }
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private static void roundOfAnnaAndCleoInRedAndBenInBlue(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection cleo) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    cleo.joinRoom(code, "Cleo", "RED");
    skipViews(2, anna);
    skipViews(1, ben);
    anna.addTestRound(10);
    skipViews(1, anna, ben, cleo);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben, cleo);
  }

  private static String roundOfAnnaInRedAndBenInBlue(BrowserConnection anna, BrowserConnection ben)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    anna.addTestRound(10);
    skipViews(1, anna, ben);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben);
    return code;
  }
}

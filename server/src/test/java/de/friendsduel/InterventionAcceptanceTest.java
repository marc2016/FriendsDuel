package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.pointsOf;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class InterventionAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void whenTheRoomAdminSkipsARoundThatIsNotTheLastItEndsWithoutPointsAndTheRoundBreakFollows()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(2, anna, ben);

      anna.skipRound();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND_BREAK");
        assertThat(pointsOf(view, "RED")).isZero();
        assertThat(pointsOf(view, "BLUE")).isZero();
      }
    }
  }

  @Test
  void whenTheRoomAdminSkipsTheLastRoundItEndsWithoutPointsAndEveryoneSeesTheResultOfTheEvening()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(1, anna, ben);

      anna.skipRound();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("RESULT");
        assertThat(pointsOf(view, "RED")).isZero();
        assertThat(pointsOf(view, "BLUE")).isZero();
      }
    }
  }

  @Test
  void everyoneSeesThatTheRoundWasSkippedUntilTheNextRoundBegins() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(2, anna, ben);
      anna.skipRound();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.at("/match/roundSkipped").asBoolean(false)).isTrue();
      }
      anna.startNextRound();
      assertThat(ben.nextView().at("/match/roundSkipped").asBoolean(true)).isFalse();
    }
  }

  @Test
  void whenTheRoomAdminCorrectsRedAtOneHundredTwentyByTwentyEveryoneSeesOneHundredFortyAndTheHint()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakWithRedAtOneHundredTwenty(anna, ben);

      anna.correctScore("RED", 20);

      for (BrowserConnection device : new BrowserConnection[] {anna, ben}) {
        assertThat(pointsOf(device.nextView(), "RED")).isEqualTo(140);
        JsonNode hint = device.nextMessageOfType("scoreCorrected");
        assertThat(hint.get("team").asString()).isEqualTo("RED");
        assertThat(hint.get("amount").asInt()).isEqualTo(20);
      }
    }
  }

  @Test
  void whenTheRoomAdminCorrectsBlueAtOneHundredTwentyByMinusTwentyEveryoneSeesOneHundredAndTheHint()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakWithBlueAtOneHundredTwenty(anna, ben);

      anna.correctScore("BLUE", -20);

      for (BrowserConnection device : new BrowserConnection[] {anna, ben}) {
        assertThat(pointsOf(device.nextView(), "BLUE")).isEqualTo(100);
        JsonNode hint = device.nextMessageOfType("scoreCorrected");
        assertThat(hint.get("team").asString()).isEqualTo("BLUE");
        assertThat(hint.get("amount").asInt()).isEqualTo(-20);
      }
    }
  }

  @Test
  void aPlayerWhoConnectsAgainAfterACorrectionSeesTheCorrectedScoreButNotTheHintAgain()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      roundBreakWithRedAtOneHundredTwenty(anna, ben);
      anna.correctScore("RED", 20);
      ben.nextMessageOfType("scoreCorrected");
      ben.loseConnection();

      JsonNode viewAfterReturning = benAgain.returnToSeat(ben.sessionKey());

      assertThat(pointsOf(viewAfterReturning, "RED")).isEqualTo(140);
      benAgain.expectNoFurtherMessage();
    }
  }

  @Test
  void aCorrectionWhileTheEveningIsPausedCountsAndTheEveningStaysPaused() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(2, anna, ben);
      anna.pauseEvening();
      skipViews(1, anna, ben);

      anna.correctScore("BLUE", 20);

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(pointsOf(view, "BLUE")).isEqualTo(20);
        assertThat(view.at("/match/pause").isObject()).isTrue();
      }
    }
  }

  @Test
  void afterTheViewOfACorrectedScoreEveryDeviceIsToldTheNewScoreAsAShowMoment() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakWithRedAtOneHundredTwenty(anna, ben);

      anna.correctScore("RED", -20);
      skipViews(1, anna, ben);

      for (JsonNode effect : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(effect.get("type").asString()).isEqualTo("scoreChanged");
        assertThat(effect.get("team").asString()).isEqualTo("RED");
        assertThat(effect.get("points").asInt()).isEqualTo(100);
      }
    }
  }

  @ParameterizedTest
  @ValueSource(ints = {-121, 99_880})
  void
      aCorrectionThatTakesTheScoreBelowZeroOrAboveNinetyNineThousandNineHundredNinetyNineIsRejectedAndTheTeamStaysAtOneHundredTwenty(
          int amount) throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakWithRedAtOneHundredTwenty(anna, ben);

      anna.correctScore("RED", amount);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Der Punktestand muss danach zwischen 0 und 99 999 liegen.");
      ben.acceptAnnouncement();
      assertThat(pointsOf(anna.nextView(), "RED")).isEqualTo(120);
    }
  }

  @Test
  void aCorrectionByZeroIsRejectedAndNobodySeesAHint() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(2, anna, ben);
      anna.skipEverythingSoFar();
      ben.skipEverythingSoFar();

      anna.correctScore("RED", 0);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Eine Korrektur braucht einen Betrag ungleich 0.");
      anna.expectNoFurtherMessage();
      ben.expectNoFurtherMessage();
    }
  }

  @Test
  void aCorrectionInTheLobbyOrAtTheResultOfTheEveningIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");

      anna.correctScore("RED", 10);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Gerade läuft kein Abend.");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      ben.nextMessageOfType("roundStarted");
      ben.buzz();
      anna.nextMessageOfType("eveningFinished");

      anna.correctScore("RED", 10);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Gerade läuft kein Abend.");
    }
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "{\"type\":\"pauseMatch\"}",
        "{\"type\":\"skipRound\"}",
        "{\"type\":\"correctScore\",\"team\":\"RED\",\"amount\":50}"
      })
  void anInterventionByAPlayerWithoutTheRoleRoomAdminIsRejectedAndTheGameStaysUnchanged(
      String intervention) throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(2, anna, ben);

      ben.send(intervention);

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      ben.buzz();
      JsonNode viewAfterwards = anna.nextView();
      assertThat(viewAfterwards.get("phase").asString()).isEqualTo("ROUND_BREAK");
      assertThat(pointsOf(viewAfterwards, "RED")).isZero();
      assertThat(pointsOf(viewAfterwards, "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void
      whenTheRoomAdminRemovesAPlayerInARoundWhereEveryoneMayBuzzTheRoundGoesOnAndTheOthersCanStillBuzz()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "BLUE");
      skipViews(2, anna);
      skipViews(1, ben);
      anna.addTestRound(10);
      anna.addTestRound(10);
      skipViews(2, anna, ben, cleo);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben, cleo);

      anna.removePlayer("Ben");

      for (JsonNode view : new JsonNode[] {anna.nextView(), cleo.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
      }
      cleo.buzz();
      JsonNode viewAfterTheBuzz = anna.nextView();
      assertThat(viewAfterTheBuzz.get("phase").asString()).isEqualTo("ROUND_BREAK");
      assertThat(pointsOf(viewAfterTheBuzz, "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void whenTheRoomAdminRemovesTheLastPlayerWhoIsNotReadyTheNextRoundBeginsForEveryoneElse()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenAndCleoInBlue(anna, ben, cleo);
      anna.acceptAnnouncement();
      ben.acceptAnnouncement();
      skipViews(2, anna, ben);

      anna.removePlayer("Cleo");

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
      }
    }
  }

  @Test
  void
      whenTheRoomAdminTriesToMoveAPlayerDuringARoundItIsRejectedWithTheHintThatThisIsPossibleAfterTheRound()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      firstRoundOfAnnaInRedAndBenInBlueOf(2, anna, ben);

      anna.movePlayer("Ben", "RED");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Spieler lassen sich erst nach der Runde verschieben.");
      ben.buzz();
      assertThat(nicknamesIn(teamOf(anna.nextView(), "BLUE"))).containsExactly("Ben");
    }
  }

  private static void roundBreakOfAnnaInRedAndBenAndCleoInBlue(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection cleo) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    cleo.joinRoom(code, "Cleo", "BLUE");
    skipViews(2, anna);
    skipViews(1, ben);
    anna.addTestRound(10);
    anna.addTestRound(10);
    skipViews(2, anna, ben, cleo);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben, cleo);
    ben.buzz();
    skipViews(1, anna, ben, cleo);
  }

  private static void roundBreakWithRedAtOneHundredTwenty(
      BrowserConnection anna, BrowserConnection ben) throws Exception {
    roundBreakWithOneHundredTwentyPointsBuzzedBy(anna, anna, ben);
  }

  private static void roundBreakWithBlueAtOneHundredTwenty(
      BrowserConnection anna, BrowserConnection ben) throws Exception {
    roundBreakWithOneHundredTwentyPointsBuzzedBy(ben, anna, ben);
  }

  private static void roundBreakWithOneHundredTwentyPointsBuzzedBy(
      BrowserConnection buzzer, BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    anna.addTestRound(120);
    anna.addTestRound(10);
    skipViews(2, anna, ben);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben);
    buzzer.buzz();
    skipViews(1, anna, ben);
  }

  private static void firstRoundOfAnnaInRedAndBenInBlueOf(
      int rounds, BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    for (int round = 0; round < rounds; round++) {
      anna.addTestRound(10);
    }
    skipViews(rounds, anna, ben);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben);
  }
}

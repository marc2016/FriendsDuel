package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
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
class ShowMomentAcceptanceTest {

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
  void onlyOnceEveryPlayerHasAcceptedTheCardOfTheFirstRoundIsEveryoneToldThatItStarts()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(2, anna, ben, screen);
      anna.startEvening();
      for (var device : List.of(anna, ben, screen)) {
        assertThat(device.nextMessage().get("type").asString()).isEqualTo("roomView");
        device.expectNoFurtherMessage();
      }
      anna.acceptAnnouncement();
      skipViews(1, anna, ben, screen);

      ben.acceptAnnouncement();

      for (var device : List.of(anna, ben, screen)) {
        expectViewAndOnceTheStartOfRound(device, 1, 2);
      }
    }
  }

  @Test
  void whenTheLastPlayerWhoIsNotReadyDisconnectsEveryoneElseIsToldOnceThatTheNextRoundStarts()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code =
          lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(2, anna, ben, screen);
      cleo.joinRoom(code, "Cleo", "BLUE");
      skipViews(1, anna, ben, screen);
      anna.startEveningPastTheCard();
      skipViews(2, ben);
      ben.buzz();
      // The evening, the round and the break: only then is there a card to accept.
      skipViews(3, anna);
      anna.acceptAnnouncement();
      skipViews(2, ben);
      ben.acceptAnnouncement();
      skipEverythingSoFar(anna, ben, screen);

      cleo.loseConnection();

      for (var device : List.of(anna, ben, screen)) {
        expectViewAndOnceTheStartOfRound(device, 2, 2);
      }
    }
  }

  @Test
  void whenTheLastConnectedPlayerDeclaresReadyEveryPlayerAndScreenIsToldOnceThatTheNextRoundStarts()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen);
      anna.acceptAnnouncement();
      skipViews(1, ben);
      skipEverythingSoFar(anna, screen);

      ben.acceptAnnouncement();

      for (var device : List.of(anna, ben, screen)) {
        expectViewAndOnceTheStartOfRound(device, 2, 2);
      }
    }
  }

  @Test
  void whenTheRoomAdminStartsTheNextRoundEveryPlayerAndScreenIsToldOnceThatItStarts()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen);

      anna.startNextRound();

      for (var device : List.of(anna, ben, screen)) {
        expectViewAndOnceTheStartOfRound(device, 2, 2);
      }
    }
  }

  @Test
  void
      whenABuzzEndsTheLastRoundEveryPlayerAndScreenIsToldOnceAfterItsShowMomentsThatTheTeamOfTheBuzzerWon()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(1, anna, ben, screen);
      anna.startEveningPastTheCard();
      skipViews(2, ben);
      skipEverythingSoFar(anna, ben, screen);

      ben.buzz();

      for (var device : List.of(anna, ben, screen)) {
        assertThat(device.nextMessage().get("type").asString()).isEqualTo("roomView");
        assertThat(device.nextMessage().get("type").asString()).isEqualTo("roundEffect");
        assertThat(device.nextMessage().get("type").asString()).isEqualTo("scoreChanged");
        JsonNode finished = device.nextMessage();
        assertThat(finished.get("type").asString()).isEqualTo("eveningFinished");
        assertThat(finished.get("winner").asString()).isEqualTo("BLUE");
        device.expectNoFurtherMessage();
      }
    }
  }

  @Test
  void whenTheTimeOfTheLastRoundIsUpEveryPlayerAndScreenIsToldOnceThatTheEveningEndedInADraw()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(1, anna, ben, screen);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben, screen);
      skipEverythingSoFar(anna, ben, screen);

      time.advanceBy(TEST_ROUND_TIME_LIMIT);

      for (var device : List.of(anna, ben, screen)) {
        assertThat(device.nextMessage().get("type").asString()).isEqualTo("roomView");
        JsonNode finished = device.nextMessage();
        assertThat(finished.get("type").asString()).isEqualTo("eveningFinished");
        assertThat(finished.get("winner").isNull()).isTrue();
        device.expectNoFurtherMessage();
      }
    }
  }

  @Test
  void whenTheRoomAdminPausesAndResumesARoundNobodyIsToldThatARoundStarts() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(1, anna, ben, screen);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben, screen);
      skipEverythingSoFar(anna, ben, screen);

      anna.pauseEvening();
      anna.resumeEvening();

      for (var device : List.of(anna, ben, screen)) {
        skipViews(2, device);
        device.expectNoFurtherMessage();
      }
    }
  }

  @Test
  void aPlayerWhoReturnsToTheSeatDuringARoundOrAtTheResultIsToldNeitherStartNorEnd()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(1, anna, ben, screen);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);
      ben.loseConnection();
      skipEverythingSoFar(anna);

      try (var benAgain = BrowserConnection.open(port)) {
        assertThat(benAgain.returnToSeat(ben.sessionKey()).get("phase").asString())
            .isEqualTo("ROUND");
        benAgain.expectNoFurtherMessage();
        anna.resumeEvening();
        skipViews(1, benAgain);
        anna.buzz();
        skipEverythingSoFar(benAgain);
        benAgain.loseConnection();
      }
      try (var benOnceMore = BrowserConnection.open(port)) {
        assertThat(benOnceMore.returnToSeat(ben.sessionKey()).get("phase").asString())
            .isEqualTo("RESULT");
        benOnceMore.expectNoFurtherMessage();
      }
    }
  }

  private static String lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(
      int rounds, BrowserConnection anna, BrowserConnection ben, BrowserConnection screen)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    screen.watchRoom(code);
    skipViews(2, anna);
    skipViews(1, ben);
    for (int round = 0; round < rounds; round++) {
      anna.addTestRound(10);
    }
    skipViews(rounds, anna, ben, screen);
    return code;
  }

  private static void roundBreakOfAnnaInRedAndBenInBlueWatchedByAScreen(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection screen) throws Exception {
    lobbyOfAnnaInRedAndBenInBlueWatchedByAScreenWithTestRounds(2, anna, ben, screen);
    anna.startEveningPastTheCard();
    skipViews(2, ben);
    ben.buzz();
    skipViews(2, anna);
    skipEverythingSoFar(anna, ben, screen);
  }

  private static void skipEverythingSoFar(BrowserConnection... devices) throws Exception {
    for (var device : devices) {
      device.skipEverythingSoFar();
    }
  }

  private static void expectViewAndOnceTheStartOfRound(
      BrowserConnection device, int number, int count) throws Exception {
    assertThat(device.nextMessage().get("type").asString()).isEqualTo("roomView");
    JsonNode message = device.nextMessage();
    assertThat(message.get("type").asString()).isEqualTo("roundStarted");
    assertThat(message.get("number").asInt()).isEqualTo(number);
    assertThat(message.get("count").asInt()).isEqualTo(count);
    device.expectNoFurtherMessage();
  }
}

package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class SpectatorAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void thePlayersAreToldHowManyDevicesWatchTheirRoom() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var television = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      television.watchRoom(code);
      assertThat(anna.nextSpectatorCount()).isEqualTo(1);
      try (var secondScreen = BrowserConnection.open(port);
          var ben = BrowserConnection.open(port)) {
        secondScreen.watchRoom(code);
        assertThat(anna.nextSpectatorCount()).isEqualTo(2);

        ben.joinRoom(code, "Ben", "BLUE");
        assertThat(ben.nextSpectatorCount()).isEqualTo(2);
      }

      assertThat(anna.nextSpectatorCount()).isEqualTo(1);
    }
  }

  @Test
  void aScreenWatchingARoomOfFourPlayersShowsTheRoomAndTheRoomStillHasFourPlayers()
      throws Exception {
    List<BrowserConnection> players = new ArrayList<>();
    try (var screen = BrowserConnection.open(port)) {
      String code = roomWithPlayers(4, players);

      JsonNode view = screen.watchRoom(code);

      assertThat(view.get("type").asString()).isEqualTo("roomView");
      assertThat(view.get("code").asString()).isEqualTo(code);
      assertThat(nicknamesIn(view)).hasSize(4);
      players.getFirst().addTestRound(10);
      assertThat(nicknamesIn(players.getLast().nextView())).hasSize(4);
    } finally {
      closeAll(players);
    }
  }

  @Test
  void aRoomWithTwelvePlayersCanStillBeWatched() throws Exception {
    List<BrowserConnection> players = new ArrayList<>();
    try (var screen = BrowserConnection.open(port)) {
      String code = roomWithPlayers(12, players);

      JsonNode view = screen.watchRoom(code);

      assertThat(view.get("type").asString()).isEqualTo("roomView");
      assertThat(nicknamesIn(view)).hasSize(12);
    } finally {
      closeAll(players);
    }
  }

  @Test
  void twoScreensWatchingTheSameRoomShowTheSameState() throws Exception {
    List<BrowserConnection> players = new ArrayList<>();
    try (var firstScreen = BrowserConnection.open(port);
        var secondScreen = BrowserConnection.open(port)) {
      String code = roomWithPlayers(2, players);
      JsonNode viewOfFirstScreen = firstScreen.watchRoom(code);

      JsonNode viewOfSecondScreen = secondScreen.watchRoom(code);

      assertThat(withoutServerTime(viewOfSecondScreen))
          .isEqualTo(withoutServerTime(viewOfFirstScreen));
      players.getFirst().addTestRound(10);
      JsonNode changedOnFirstScreen = firstScreen.nextView();
      assertThat(changedOnFirstScreen.get("playlist")).hasSize(1);
      assertThat(withoutServerTime(secondScreen.nextView()))
          .isEqualTo(withoutServerTime(changedOnFirstScreen));
    } finally {
      closeAll(players);
    }
  }

  @Test
  void thePlayersAreToldWhetherAScreenIsWatchingTheirRoom() throws Exception {
    List<BrowserConnection> players = new ArrayList<>();
    BrowserConnection firstScreen = BrowserConnection.open(port);
    BrowserConnection secondScreen = BrowserConnection.open(port);
    try {
      String code = roomWithPlayers(1, players);
      BrowserConnection anna = players.getFirst();

      assertThat(firstScreen.watchRoom(code).get("watched").asBoolean()).isTrue();
      assertThat(anna.nextView().get("watched").asBoolean()).isTrue();

      secondScreen.watchRoom(code);
      firstScreen.close();
      anna.addTestRound(10);
      assertThat(anna.nextView().get("watched").asBoolean()).isTrue();

      secondScreen.close();
      assertThat(anna.nextView().get("watched").asBoolean()).isFalse();
    } finally {
      closeAll(players);
    }
  }

  @Test
  void aGameActionOrInterventionSentByAScreenIsRejectedAndLeavesTheGameUnchanged()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      watchRoomOfAnnaInRedAndBenInBlue(screen, anna, ben);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      screen.nextMessageOfType("roundStarted");

      screen.buzz();
      screen.correctScore("BLUE", 500);
      screen.skipRound();

      for (int action = 0; action < 3; action++) {
        JsonNode rejection = screen.nextMessage();
        assertThat(rejection.get("type").asString()).isEqualTo("rejected");
        assertThat(rejection.get("message").asString())
            .isEqualTo("Als Zuschauer kannst du nicht mitspielen.");
      }
      anna.buzz();
      JsonNode viewAfterBuzzOfAnna = screen.nextView();
      assertThat(viewAfterBuzzOfAnna.get("phase").asString()).isEqualTo("RESULT");
      assertThat(pointsOf(viewAfterBuzzOfAnna, "RED")).isEqualTo(10);
      assertThat(pointsOf(viewAfterBuzzOfAnna, "BLUE")).isZero();
    }
  }

  @Test
  void whenTheRoomAdminCorrectsAScoreTheScreenShowsTheNewScoreAndTheHintWithTeamAndAmount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      watchRoomOfAnnaInRedAndBenInBlue(screen, anna, ben);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      screen.nextMessageOfType("roundStarted");

      anna.correctScore("BLUE", 30);

      assertThat(pointsOf(screen.nextView(), "BLUE")).isEqualTo(30);
      JsonNode hint = screen.nextMessageOfType("scoreCorrected");
      assertThat(hint.get("team").asString()).isEqualTo("BLUE");
      assertThat(hint.get("amount").asInt()).isEqualTo(30);
    }
  }

  @Test
  void theNextRoundBeginsOnceTheLastConnectedPlayerIsReadyWithoutWaitingForTheScreen()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      watchRoomOfAnnaInRedAndBenInBlue(screen, anna, ben);
      anna.addTestRound(10);
      anna.addTestRound(20);
      anna.startEveningPastTheCard();
      skipViews(4, screen);
      ben.buzz();
      skipViews(1, screen);
      anna.acceptAnnouncement();
      skipViews(1, screen);

      ben.acceptAnnouncement();

      JsonNode view = screen.nextView();
      assertThat(view.get("phase").asString()).isEqualTo("ROUND");
      assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
    }
  }

  @Test
  void aScreenIsShownAChangeEveryoneMaySeeTogetherWithThePhonesIncludingItsShowMoments()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      watchRoomOfAnnaInRedAndBenInBlue(screen, anna, ben);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");
      screen.nextMessageOfType("roundStarted");

      ben.buzz();

      for (var device : new BrowserConnection[] {anna, screen}) {
        JsonNode view = device.nextMessage();
        assertThat(view.get("type").asString()).isEqualTo("roomView");
        assertThat(view.get("match").get("round").get("content").get("firstBuzzer").asString())
            .isEqualTo("Ben");
        JsonNode buzzed = device.nextMessage();
        assertThat(buzzed.get("type").asString()).isEqualTo("roundEffect");
        assertThat(buzzed.get("effect").get("player").asString()).isEqualTo("Ben");
        JsonNode scoreChanged = device.nextMessage();
        assertThat(scoreChanged.get("type").asString()).isEqualTo("scoreChanged");
        assertThat(scoreChanged.get("points").asInt()).isEqualTo(10);
      }
    }
  }

  @Test
  void whileARoundRunsTheScreenIsOfferedNoActionAndIsNobodyInTheTeams() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      watchRoomOfAnnaInRedAndBenInBlue(screen, anna, ben);
      anna.addTestRound(10);
      skipViews(1, screen);

      anna.startEveningPastTheCard();

      JsonNode view = screen.nextViewOfARound();
      assertThat(view.get("match").get("round").get("allowedActions")).isEmpty();
      assertThat(view.findValues("self")).allMatch(self -> !self.asBoolean());
    }
  }

  @Test
  void watchingACodeWithoutARoomIsRejected() throws Exception {
    try (var screen = BrowserConnection.open(port)) {
      JsonNode reply = screen.watchRoom("NOROOM");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).startsWith("Diesen Raum gibt es nicht.");
    }
  }

  private static void watchRoomOfAnnaInRedAndBenInBlue(
      BrowserConnection screen, BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    screen.watchRoom(code);
  }

  private static JsonNode withoutServerTime(JsonNode view) {
    var copy = (ObjectNode) view.deepCopy();
    copy.remove("serverTime");
    return copy;
  }

  private String roomWithPlayers(int count, List<BrowserConnection> players) throws Exception {
    players.add(BrowserConnection.open(port));
    String code = players.getFirst().openRoom("Spieler 1");
    for (int number = 2; number <= count; number++) {
      players.add(BrowserConnection.open(port));
      players.getLast().joinRoom(code, "Spieler " + number, number % 2 == 0 ? "BLUE" : "RED");
    }
    return code;
  }

  private static void closeAll(List<BrowserConnection> connections) throws Exception {
    for (BrowserConnection connection : connections) {
      connection.close();
    }
  }
}

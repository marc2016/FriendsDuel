package de.friendsduel;

import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class EveningAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void whenARoundCountingThreeTimesComesNextEveryoneSeesInTheRoundBreakHowOftenItCounts()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 10);
      addTestRound(anna, 40);
      setMultiplier(anna, 1, 3);
      skip(3, anna, ben);
      startEvening(anna);
      skip(1, anna, ben);

      buzz(ben);

      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND_BREAK");
        JsonNode upcoming = view.get("match").get("upcoming");
        assertThat(upcoming.get("number").asInt()).isEqualTo(2);
        assertThat(upcoming.get("count").asInt()).isEqualTo(2);
        assertThat(upcoming.get("roundType").asString()).isEqualTo("testRound");
        assertThat(upcoming.get("settings").get("points").asInt()).isEqualTo(40);
        assertThat(upcoming.get("multiplier").asInt()).isEqualTo(3);
        assertThat(view.get("match").get("winner").isNull()).isTrue();
      }
    }
  }

  @Test
  void theNextRoundBeginsAsSoonAsTheLastConnectedPlayerDeclaresReady() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(2, anna, ben);
      declareReady(anna);
      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND_BREAK");
        assertThat(view.get("match").get("ready").valueStream().map(JsonNode::asString))
            .containsExactly("Anna");
      }

      declareReady(ben);

      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
      }
    }
  }

  @Test
  void whenTheRoomAdminStartsTheNextRoundBeforeEveryoneIsReadyItBeginsAtOnceForEveryone()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(2, anna, ben);

      startNextRound(anna);

      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
      }
    }
  }

  @Test
  void whenTheThirdRoundOfFiveRunsEveryoneSeesItAndTheScoreOfBothTeams() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(5, anna, ben);
      startNextRound(anna);
      skip(1, anna, ben);
      buzz(anna);
      skip(1, anna, ben);

      startNextRound(anna);

      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(3);
        assertThat(view.get("match").get("round").get("count").asInt()).isEqualTo(5);
        assertThat(pointsOf(view, "RED")).isEqualTo(10);
        assertThat(pointsOf(view, "BLUE")).isEqualTo(10);
      }
    }
  }

  @Test
  void aVisitorWhoJoinsDuringARoundSeesTheGameAtOnceButCannotActInThatRound() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 10);
      skip(1, anna, ben);
      startEvening(anna);
      skip(1, anna, ben);

      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "BLUE");

      assertThat(viewOfCleo.get("phase").asString()).isEqualTo("ROUND");
      assertThat(viewOfCleo.get("match").get("round").get("allowedActions")).isEmpty();
      buzz(cleo);
      JsonNode reply = cleo.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das ist gerade nicht erlaubt.");
    }
  }

  @Test
  void aPlayerWhoTriesToChangeTeamDuringTheEveningIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(2, anna, ben);

      ben.send(
          """
          {"type":"changeTeam","team":"RED"}
          """);

      assertThat(nextRejection(ben).get("message").asString())
          .isEqualTo("Während des Abends kannst du das Team nicht selbst wechseln.");
    }
  }

  @Test
  void aPlayerWhoTriesToLeaveTheRoomDuringTheEveningIsRejectedAndKeepsTheSeat() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(2, anna, ben);

      ben.send(
          """
          {"type":"leaveRoom"}
          """);

      assertThat(nextRejection(ben).get("message").asString())
          .isEqualTo("Während des Abends lässt sich der Raum nicht verlassen.");
      declareReady(ben);
      assertThat(nicknamesIn(teamOf(nextView(anna), "BLUE"))).containsExactly("Ben");
    }
  }

  @Test
  void aPlayerWhoClosesTheGameDuringTheEveningIsSeenAsAbsentAndReturnsToTheSameSeat()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(2, anna, ben);

      ben.loseConnection();

      JsonNode viewOfAnna = nextView(anna);
      assertThat(nicknamesIn(teamOf(viewOfAnna, "BLUE"))).containsExactly("Ben");
      assertThat(playerIn(viewOfAnna, "Ben").get("connected").asBoolean()).isFalse();
      JsonNode viewOfBenAgain = benAgain.returnToSeat(ben.sessionKey());
      assertThat(viewOfBenAgain.get("phase").asString()).isEqualTo("ROUND_BREAK");
      assertThat(selfIn(viewOfBenAgain)).isEqualTo("Ben");
      assertThat(nicknamesIn(teamOf(viewOfBenAgain, "BLUE"))).containsExactly("Ben");
    }
  }

  @Test
  void whenTheRoomAdminPreparesANewEveningEveryoneIsBackInTheLobbyAndTheNextStartBeginsAtZero()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      addTestRound(anna, 30);
      skip(1, anna, ben);
      startEvening(anna);
      skip(1, anna, ben);
      buzz(ben);
      skip(1, anna, ben);

      anna.send(
          """
          {"type":"returnToLobby"}
          """);

      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("phase").asString()).isEqualTo("LOBBY");
        assertThat(view.get("code").asString()).isEqualTo(code);
        assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Anna");
        assertThat(nicknamesIn(teamOf(view, "BLUE"))).containsExactly("Ben");
        assertThat(view.get("playlist").get(0).get("settings").get("points").asInt()).isEqualTo(30);
      }
      startEvening(anna);
      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(pointsOf(view, "RED")).isZero();
        assertThat(pointsOf(view, "BLUE")).isZero();
      }
    }
  }

  @Test
  void whenTheLastPlayerWhoIsNotReadyDisconnectsTheNextRoundBeginsForEveryoneElse()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "BLUE");
      skip(2, anna);
      skip(1, ben);
      addTestRound(anna, 10);
      addTestRound(anna, 10);
      skip(2, anna, ben, cleo);
      startEvening(anna);
      skip(1, anna, ben, cleo);
      buzz(ben);
      skip(1, anna, ben, cleo);
      declareReady(anna);
      declareReady(ben);
      skip(2, anna, ben);

      cleo.loseConnection();

      for (JsonNode view : new JsonNode[] {nextView(anna), nextView(ben)}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
      }
    }
  }

  private static void roundBreakOfAnnaInRedAndBenInBlueBeforeTheSecondOf(
      int rounds, BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    for (int round = 0; round < rounds; round++) {
      addTestRound(anna, 10);
    }
    skip(rounds, anna, ben);
    startEvening(anna);
    skip(1, anna, ben);
    buzz(ben);
    skip(1, anna, ben);
  }

  private static void startNextRound(BrowserConnection admin) throws Exception {
    admin.send(
        """
        {"type":"startNextRound"}
        """);
  }

  private static int pointsOf(JsonNode view, String team) {
    for (JsonNode score : view.get("match").get("scores")) {
      if (score.get("team").asString().equals(team)) {
        return score.get("points").asInt();
      }
    }
    throw new AssertionError("no score of team " + team + " in " + view);
  }

  private static void declareReady(BrowserConnection player) throws Exception {
    player.send(
        """
        {"type":"declareReady"}
        """);
  }

  private static JsonNode nextView(BrowserConnection device) throws Exception {
    JsonNode message = device.nextMessage();
    while (!message.get("type").asString().equals("roomView")) {
      message = device.nextMessage();
    }
    return message;
  }

  private static JsonNode nextRejection(BrowserConnection device) throws Exception {
    JsonNode message = device.nextMessage();
    while (!message.get("type").asString().equals("rejected")) {
      message = device.nextMessage();
    }
    return message;
  }

  private static void skip(int views, BrowserConnection... devices) throws Exception {
    for (var device : devices) {
      for (int view = 0; view < views; view++) {
        nextView(device);
      }
    }
  }

  private static void addTestRound(BrowserConnection admin, int points) throws Exception {
    admin.send(
        """
        {"type":"addPlaylistEntry","roundType":"testRound","settings":{"points":%d}}
        """
            .formatted(points));
  }

  private static void setMultiplier(BrowserConnection admin, int position, int multiplier)
      throws Exception {
    admin.send(
        """
        {"type":"setMultiplier","position":%d,"multiplier":%d}
        """
            .formatted(position, multiplier));
  }

  private static void startEvening(BrowserConnection admin) throws Exception {
    admin.send(
        """
        {"type":"startMatch"}
        """);
  }

  private static void buzz(BrowserConnection player) throws Exception {
    player.send(
        """
        {"type":"buzz"}
        """);
  }
}

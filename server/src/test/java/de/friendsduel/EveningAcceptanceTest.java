package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static de.friendsduel.RoomViews.pointsOf;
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
      anna.addTestRound(10);
      anna.addTestRound(40);
      anna.setMultiplier(1, 3);
      skipViews(3, anna, ben);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);

      ben.buzz();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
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
      anna.acceptAnnouncement();
      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("ROUND_BREAK");
        assertThat(view.get("match").get("accepted").valueStream().map(JsonNode::asString))
            .containsExactly("Anna");
      }

      ben.acceptAnnouncement();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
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

      anna.startNextRound();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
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
      anna.startNextRound();
      skipViews(1, anna, ben);
      anna.buzz();
      skipViews(1, anna, ben);

      anna.startNextRound();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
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
      anna.addTestRound(10);
      skipViews(1, anna, ben);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);

      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "BLUE");

      assertThat(viewOfCleo.get("phase").asString()).isEqualTo("ROUND");
      assertThat(viewOfCleo.get("match").get("round").get("allowedActions")).isEmpty();
      cleo.buzz();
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

      assertThat(ben.nextRejection().get("message").asString())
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

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Während des Abends lässt sich der Raum nicht verlassen.");
      ben.acceptAnnouncement();
      assertThat(nicknamesIn(teamOf(anna.nextView(), "BLUE"))).containsExactly("Ben");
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

      JsonNode viewOfAnna = anna.nextView();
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
      anna.addTestRound(30);
      skipViews(1, anna, ben);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);
      ben.buzz();
      skipViews(1, anna, ben);

      anna.returnToLobby();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("phase").asString()).isEqualTo("LOBBY");
        assertThat(view.get("code").asString()).isEqualTo(code);
        assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Anna");
        assertThat(nicknamesIn(teamOf(view, "BLUE"))).containsExactly("Ben");
        assertThat(view.get("playlist").get(0).get("settings").get("points").asInt()).isEqualTo(30);
      }
      anna.startEveningPastTheCard();
      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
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
      skipViews(2, anna);
      skipViews(1, ben);
      anna.addTestRound(10);
      anna.addTestRound(10);
      skipViews(2, anna, ben, cleo);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben, cleo);
      ben.buzz();
      skipViews(1, anna, ben, cleo);
      anna.acceptAnnouncement();
      ben.acceptAnnouncement();
      skipViews(2, anna, ben);

      cleo.loseConnection();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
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
      anna.addTestRound(10);
    }
    skipViews(rounds, anna, ben);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben);
    ben.buzz();
    skipViews(1, anna, ben);
  }
}

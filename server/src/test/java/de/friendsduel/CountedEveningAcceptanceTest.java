package de.friendsduel;

import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without accounts and evenings, so that each can use the names it names.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class CountedEveningAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void anEveningPlayedToTheResultCountsForMarcInRedButNothingIsKeptForTheGuest() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var guest = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      String code = marc.openRoom("Marc");
      guest.joinRoom(code, "Ben", "BLUE");
      marc.addTestRound(10);
      marc.startEveningPastTheCard();
      marc.nextViewIn("ROUND");

      marc.buzz();
      marc.nextViewIn("RESULT");

      JsonNode profile = marc.showProfileWaitingForIt();
      assertThat(profile.get("played").asInt()).isEqualTo(1);
      assertThat(profile.at("/history/0/ownTeam").asString()).isEqualTo("RED");
      assertThat(nicknamesOnTheLeaderboard(marc)).containsExactly("marc_l");
    }
  }

  @Test
  void marcWhoHoldsASeatButIsDisconnectedWhenTheResultComesHasTheEveningCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var marcAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      try (var marc = BrowserConnection.open(port)) {
        marc.register("marc_l", "geheim12");
        marc.joinRoom(code, "Marc", "RED");
        anna.addTestRound(10);
        anna.startEveningPastTheCard();
        marc.nextViewIn("ROUND");
      }
      JsonNode viewOfAnna = anna.nextView();
      while (!isAway("Marc", viewOfAnna)) {
        viewOfAnna = anna.nextView();
      }

      anna.buzz();
      anna.nextViewIn("RESULT");

      marcAgain.signIn("marc_l", "geheim12");
      assertThat(marcAgain.showProfileWaitingForIt().get("played").asInt()).isEqualTo(1);
    }
  }

  @Test
  void annaWhoJoinedBlueInTheThirdRoundAndWasThenMovedToRedHasTheEveningCountedInRed()
      throws Exception {
    try (var clara = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      String code = clara.openRoom("Clara");
      ben.joinRoom(code, "Ben", "BLUE");
      for (int round = 0; round < 4; round++) {
        clara.addTestRound(10);
      }
      clara.startEveningPastTheCard();
      clara.nextViewIn("ROUND");
      for (int round = 1; round < 3; round++) {
        clara.buzz();
        clara.nextViewIn("ROUND_BREAK");
        clara.startNextRound();
        clara.nextViewIn("ROUND");
      }
      anna.register("anna", "geheim12");
      anna.joinRoom(code, "Anna", "BLUE");
      clara.buzz();
      clara.nextViewIn("ROUND_BREAK");
      clara.movePlayer("Anna", "RED");
      clara.startNextRound();
      clara.nextViewIn("ROUND");

      clara.buzz();
      clara.nextViewIn("RESULT");

      JsonNode profile = anna.showProfileWaitingForIt();
      assertThat(profile.get("played").asInt()).isEqualTo(1);
      assertThat(profile.at("/history/0/ownTeam").asString()).isEqualTo("RED");
    }
  }

  @Test
  void benWhoWasRemovedByTheRoomAdminInTheSecondRoundHasNoEveningCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var dora = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      dora.joinRoom(code, "Dora", "BLUE");
      ben.register("ben", "geheim12");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      anna.nextViewIn("ROUND");
      anna.buzz();
      anna.nextViewIn("ROUND_BREAK");
      anna.startNextRound();
      anna.nextViewIn("ROUND");
      anna.removePlayer("Ben");
      ben.nextMessageOfType("removedFromRoom");

      anna.buzz();
      anna.nextViewIn("RESULT");

      assertThat(ben.showProfileWaitingForIt().get("played").asInt()).isZero();
    }
  }

  @Test
  void anEveningWhoseRoomIsClosedBeforeTheResultCountsForNobody() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      String code = marc.openRoom("Marc");
      ben.register("ben", "geheim12");
      ben.joinRoom(code, "Ben", "BLUE");
      marc.addTestRound(10);
      marc.startEveningPastTheCard();
      marc.nextViewIn("ROUND");

      marc.closeOwnRoom();
      ben.nextMessageOfType("roomClosed");

      assertThat(marc.showProfileWaitingForIt().get("played").asInt()).isZero();
      assertThat(ben.showProfileWaitingForIt().get("played").asInt()).isZero();
    }
  }

  @Test
  void aNewEveningPreparedByTheRoomAdminAndPlayedToTheResultCountsAsAnEveningOfItsOwn()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      String code = marc.openRoom("Marc");
      ben.joinRoom(code, "Ben", "BLUE");
      marc.addTestRound(10);
      marc.startEveningPastTheCard();
      marc.nextViewIn("ROUND");
      marc.buzz();
      marc.nextViewIn("RESULT");

      marc.returnToLobby();
      marc.nextViewIn("LOBBY");
      marc.startEveningPastTheCard();
      marc.nextViewIn("ROUND");
      ben.buzz();
      marc.nextViewIn("RESULT");

      JsonNode profile = marc.showProfileWaitingForIt();
      assertThat(profile.get("played").asInt()).isEqualTo(2);
      assertThat(profile.get("won").asInt()).isEqualTo(1);
    }
  }

  private static boolean isAway(String nickname, JsonNode view) {
    return nicknamesIn(view).contains(nickname)
        && !playerIn(view, nickname).get("connected").asBoolean();
  }

  private static List<String> nicknamesOnTheLeaderboard(BrowserConnection device) throws Exception {
    return device
        .showLeaderboardWaitingForIt()
        .get("entries")
        .valueStream()
        .map(entry -> entry.get("nickname").asString())
        .toList();
  }
}

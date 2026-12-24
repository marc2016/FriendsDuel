package de.friendsduel;

import static de.friendsduel.RoomViews.adminsIn;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static de.friendsduel.RoomViews.pointsOf;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.AccountStore;
import de.friendsduel.room.AvatarHair;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RoomRegistry;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without accounts, so that each can use the usernames it names.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class AccountSeatAcceptanceTest {

  private static final String CROWN = ProfileAcceptanceTest.CROWN;
  private static final String BEANIE = CROWN.replace("CROWN", "BEANIE");

  @LocalServerPort private int port;
  @Autowired private AccountStore accounts;
  @Autowired private RoomRegistry rooms;

  @Test
  void aSignedInPlayerWhoJoinsWithTheSavedNicknameAndFigureSitsWithThemOnASeatOfTheAccount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", CROWN);

      JsonNode view = marc.joinRoomWithAvatar(code, "Marc", "BLUE", CROWN);

      assertThat(selfIn(view)).isEqualTo("Marc");
      assertThat(playerIn(view, "Marc").at("/avatar/hair").asString()).isEqualTo("CROWN");
      assertThat(accountOfSeat(code, "Marc")).isEqualTo(accountIdOf("marc_l"));
    }
  }

  @Test
  void aSignedInPlayerWhoSwapsTheCrownForABeanieOnJoiningSitsWithTheBeanieWhichIsSavedFromThenOn()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", CROWN);

      JsonNode view = marc.joinRoomWithAvatar(code, "Marc", "BLUE", BEANIE);

      JsonNode freshSignedIn = marc.nextMessageOfType("signedIn");
      assertThat(playerIn(view, "Marc").at("/avatar/hair").asString()).isEqualTo("BEANIE");
      assertThat(freshSignedIn.at("/avatar/hair").asString()).isEqualTo("BEANIE");
      assertThat(freshSignedIn.get("signInKey").isNull()).isTrue();
      assertThat(accounts.withUsername("marc_l").orElseThrow().avatar().hair())
          .isEqualTo(AvatarHair.BEANIE);
    }
  }

  @Test
  void aSignedInPlayerWhoJoinsAsMarcLSitsAsMarcLButKeepsTheSavedNicknameMarc() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", CROWN);

      JsonNode view = marc.joinRoomWithAvatar(code, "Marc L", "BLUE", CROWN);

      assertThat(marc.nextMessageOfType("signedIn").get("nickname").asString()).isEqualTo("Marc");
      assertThat(selfIn(view)).isEqualTo("Marc L");
      assertThat(accounts.withUsername("marc_l").orElseThrow().nickname())
          .isEqualTo(new Nickname("Marc"));
    }
  }

  @Test
  void joiningWithTheSavedNicknameOfAGuestInTheRoomIsRejectedAsTakenLikeAnyJoining()
      throws Exception {
    try (var guest = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port)) {
      String code = guest.openRoom("Marc");
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", CROWN);

      JsonNode reply = marc.joinRoomWithAvatar(code, "Marc", "BLUE", CROWN);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dieser Name ist schon vergeben.");
      marc.expectNoFurtherMessage();
    }
  }

  @Test
  void aSignedInPlayerWhoOpensARoomSitsOnASeatOfTheAccountWhoseFigureIsSavedFromThenOn()
      throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", CROWN);

      marc.send(
          """
          {"type":"openRoom","nickname":"Marc","team":"RED","avatar":%s}
          """
              .formatted(BEANIE));
      String code = marc.nextView().get("code").asString();

      assertThat(accountOfSeat(code, "Marc")).isEqualTo(accountIdOf("marc_l"));
      assertThat(marc.nextMessageOfType("signedIn").at("/avatar/hair").asString())
          .isEqualTo("BEANIE");
    }
  }

  @Test
  void aRoomAdminInRedWhoJoinsFromASecondPhoneWithTheSameAccountTakesTheSameSeatThere()
      throws Exception {
    try (var firstPhone = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var secondPhone = BrowserConnection.open(port)) {
      firstPhone.register("marc_l", "geheim12");
      String code = firstPhone.openRoom("Marc");
      ben.joinRoom(code, "Ben", "BLUE");
      firstPhone.addTestRound(10);
      firstPhone.addTestRound(10);
      firstPhone.startEveningPastTheCard();
      ben.nextViewOfARound();
      secondPhone.signIn("marc_l", "geheim12");

      JsonNode view = secondPhone.joinRoomWithAvatar(code, "Marc", "BLUE", CROWN);

      assertThat(view.get("phase").asString()).isEqualTo("ROUND");
      assertThat(selfIn(view)).isEqualTo("Marc");
      assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Marc");
      assertThat(adminsIn(view)).containsExactly("Marc");
      assertThat(firstPhone.nextMessageOfType("seatMovedAway")).isNotNull();
      assertThat(rooms.find(code).players())
          .filteredOn(player -> accountIdOf("marc_l").equals(player.account()))
          .hasSize(1);
    }
  }

  @Test
  void afterTheSeatMovedTheSessionKeyOfTheFirstPhoneLeadsToNoSeatAnyMore() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var firstPhone = BrowserConnection.open(port);
        var secondPhone = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      firstPhone.register("marc_l", "geheim12");
      firstPhone.joinRoomWithAvatar(code, "Marc", "BLUE", CROWN);
      String keyOfFirstPhone = firstPhone.sessionKey();
      secondPhone.signIn("marc_l", "geheim12");
      secondPhone.joinRoomWithAvatar(code, "Marc", "BLUE", CROWN);
      firstPhone.nextMessageOfType("seatMovedAway");
      firstPhone.loseConnection();

      try (var firstPhoneAgain = BrowserConnection.open(port)) {
        JsonNode reply = firstPhoneAgain.returnToSeat(keyOfFirstPhone);

        assertThat(reply.get("type").asString()).isEqualTo("roomLeft");
      }
    }
  }

  @Test
  void anAccountSeatedInRoomAWhoJoinsRoomBFromAnotherDeviceHasASeatInEach() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      String roomA = anna.openRoom("Anna");
      String roomB = ben.openRoom("Ben");
      phone.register("marc_l", "geheim12");
      phone.joinRoomWithAvatar(roomA, "Marc", "BLUE", CROWN);
      phone.skipEverythingSoFar();
      laptop.signIn("marc_l", "geheim12");

      JsonNode view = laptop.joinRoomWithAvatar(roomB, "Marc", "BLUE", CROWN);

      assertThat(selfIn(view)).isEqualTo("Marc");
      assertThat(accountOfSeat(roomA, "Marc")).isEqualTo(accountIdOf("marc_l"));
      assertThat(accountOfSeat(roomB, "Marc")).isEqualTo(accountIdOf("marc_l"));
      phone.expectNoFurtherMessage();
    }
  }

  @Test
  void aGuestWhoSignsInDuringTheEveningPlaysOnOnTheSameSeatWhichStaysAGuestSeat() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = eveningOfAnnaAndBen(anna, ben);

      ben.register("ben_k", "geheim12");
      ben.buzz();

      JsonNode view = ben.nextView();
      assertThat(selfIn(view)).isEqualTo("Ben");
      assertThat(pointsOf(view, "BLUE")).isEqualTo(10);
      assertThat(accountOfSeat(code, "Ben")).isNull();
    }
  }

  @Test
  void aPlayerWhoSignsOutOnThePhoneWithTheSeatPlaysOnAsAGuestAlsoAfterSigningInAgain()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      ben.register("ben_k", "geheim12");
      String code = eveningOfAnnaAndBen(anna, ben);
      assertThat(accountOfSeat(code, "Ben")).isEqualTo(accountIdOf("ben_k"));
      ben.skipEverythingSoFar();

      ben.signOut();

      assertThat(accountOfSeat(code, "Ben")).isNull();
      ben.signIn("ben_k", "geheim12");
      assertThat(accountOfSeat(code, "Ben")).isNull();
      ben.buzz();
      assertThat(pointsOf(ben.nextView(), "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void signingOutOnALaptopWithoutASeatInTheRoomLeavesTheSeatOnThePhoneLinkedToTheAccount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      ben.register("ben_k", "geheim12");
      String code = eveningOfAnnaAndBen(anna, ben);
      laptop.signIn("ben_k", "geheim12");

      assertThat(laptop.signOut().get("type").asString()).isEqualTo("signedOut");

      assertThat(accountOfSeat(code, "Ben")).isEqualTo(accountIdOf("ben_k"));
    }
  }

  @Test
  void aPhoneWithTheSeatThatIsSignedOutFromAnotherConnectionKeepsTheSeatLinkedToTheAccount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var secondTab = BrowserConnection.open(port)) {
      String signInKey = ben.register("ben_k", "geheim12").get("signInKey").asString();
      String code = eveningOfAnnaAndBen(anna, ben);
      secondTab.resumeAccount(signInKey);

      secondTab.signOut();

      ben.nextMessageOfType("signedOut");
      assertThat(accountOfSeat(code, "Ben")).isEqualTo(accountIdOf("ben_k"));
    }
  }

  @Test
  void twoGuestsAndASignedInPlayerPlayTheEveningWithTheSamePossibilities() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      ben.register("ben_k", "geheim12");
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "RED");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();

      for (var player : List.of(anna, ben, cleo)) {
        assertThat(player.nextViewOfARound().at("/match/round/allowedActions").toString())
            .isEqualTo("[\"BUZZ\"]");
      }
      ben.buzz();
      assertThat(pointsOf(cleo.nextMessageOfType("roomView"), "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void signingOutOfAnotherAccountOnThePhoneWithTheSeatLeavesTheSeatLinkedToItsOwnAccount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var secondTab = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String signInKey = ben.register("ben_k", "geheim12").get("signInKey").asString();
      cleo.register("cleo_m", "geheim12");
      String code = eveningOfAnnaAndBen(anna, ben);
      secondTab.resumeAccount(signInKey);
      secondTab.signOut();
      ben.nextMessageOfType("signedOut");
      ben.signIn("cleo_m", "geheim12");
      ben.skipEverythingSoFar();

      ben.signOut();

      assertThat(accountOfSeat(code, "Ben")).isEqualTo(accountIdOf("ben_k"));
    }
  }

  @Test
  void aPlayerWhoDeletesTheAccountDuringTheEveningPlaysOnOnTheSameSeatAsAGuest() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      ben.register("ben_k", "geheim12");
      String code = eveningOfAnnaAndBen(anna, ben);
      ben.skipEverythingSoFar();

      ben.deleteOwnAccount("geheim12");

      assertThat(accountOfSeat(code, "Ben")).isNull();
      ben.buzz();
      JsonNode view = ben.nextView();
      assertThat(selfIn(view)).isEqualTo("Ben");
      assertThat(pointsOf(view, "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void aPhoneWithTheSeatThatIsSignedOutByAPasswordChangeOnTheLaptopKeepsTheSeatLinkedToTheAccount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      ben.register("ben_k", "geheim12");
      String code = eveningOfAnnaAndBen(anna, ben);
      laptop.signIn("ben_k", "geheim12");

      laptop.changePassword("geheim12", "neues-pw10");

      ben.nextMessageOfType("signedOut");
      assertThat(accountOfSeat(code, "Ben")).isEqualTo(accountIdOf("ben_k"));
    }
  }

  private String eveningOfAnnaAndBen(BrowserConnection anna, BrowserConnection ben)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.addTestRound(10);
    anna.addTestRound(10);
    anna.startEveningPastTheCard();
    ben.nextViewOfARound();
    return code;
  }

  private UUID accountOfSeat(String code, String nickname) {
    return rooms.find(code).players().stream()
        .filter(player -> player.nickname().equals(new Nickname(nickname)))
        .findFirst()
        .orElseThrow()
        .account();
  }

  private UUID accountIdOf(String username) {
    return accounts.withUsername(username).orElseThrow().id();
  }
}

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
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class ReturnToSeatAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String MOHAWK_IN_STRIPES =
      """
      {"build":"STURDY","skin":"PORCELAIN","hair":"MOHAWK","hairColour":"GREEN","top":"STRIPES",\
      "topColour":"ORANGE","extras":["GLASSES","BEARD","FRECKLES"]}\
      """;

  @LocalServerPort private int port;

  @Test
  void playerWhoLosesTheConnectionIsShownAsAbsentToTheOthersAndKeepsTheSeat() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      ben.loseConnection();

      JsonNode viewOfAnna = anna.nextMessage();
      assertThat(nicknamesIn(teamOf(viewOfAnna, "BLUE"))).containsExactly("Ben");
      assertThat(playerIn(viewOfAnna, "Ben").get("connected").asBoolean()).isFalse();
      assertThat(playerIn(viewOfAnna, "Anna").get("connected").asBoolean()).isTrue();
    }
  }

  @Test
  void browserThatTakesASeatIsGivenASecretSessionKeyThatReachesNoOtherParticipant()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      JsonNode viewOfBen = ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();

      assertThat(anna.sessionKey()).isNotBlank();
      assertThat(ben.sessionKey()).isNotBlank().isNotEqualTo(anna.sessionKey());
      assertThat(anna.everythingReceived())
          .noneMatch(message -> message.contains(ben.sessionKey()));
      assertThat(viewOfBen.toString()).doesNotContain(ben.sessionKey());
    }
  }

  @Test
  void sameBrowserThatConnectsAgainSitsOnItsSeatWithoutNewInputAndSeesTheCurrentState()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      ben.loseConnection();
      anna.nextMessage();
      anna.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);
      anna.nextMessage();

      JsonNode viewOfBen = benAgain.returnToSeat(ben.sessionKey());

      assertThat(viewOfBen.get("type").asString()).isEqualTo("roomView");
      assertThat(selfIn(viewOfBen)).isEqualTo("Ben");
      assertThat(nicknamesIn(teamOf(viewOfBen, "BLUE"))).containsExactly("Anna", "Ben");
      assertThat(playerIn(viewOfBen, "Ben").get("connected").asBoolean()).isTrue();
      assertThat(playerIn(anna.nextMessage(), "Ben").get("connected").asBoolean()).isTrue();
    }
  }

  @Test
  void sameBrowserThatConnectsAgainSitsOnItsSeatWithTheSameFigure() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoomWithAvatar(code, "Ben", "BLUE", MOHAWK_IN_STRIPES);
      anna.nextMessage();
      ben.loseConnection();
      anna.nextMessage();

      JsonNode viewOfBen = benAgain.returnToSeat(ben.sessionKey());

      assertThat(playerIn(viewOfBen, "Ben").get("avatar"))
          .isEqualTo(JSON.readTree(MOHAWK_IN_STRIPES));
      assertThat(playerIn(anna.nextMessage(), "Ben").get("avatar"))
          .isEqualTo(JSON.readTree(MOHAWK_IN_STRIPES));
    }
  }

  @Test
  void
      joiningFromAnotherBrowserUnderTheNicknameOfAPlayerIsRejectedAsTakenAndLeavesTheSeatUntouched()
          throws Exception {
    try (var marc = BrowserConnection.open(port);
        var otherBrowser = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = marc.openRoom("Marc");

      JsonNode reply = otherBrowser.joinRoom(code, "Marc", "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dieser Name ist schon vergeben.");
      assertThat(otherBrowser.sessionKey()).isNull();
      cleo.joinRoom(code, "Cleo", "BLUE");
      JsonNode viewOfMarc = marc.nextMessage();
      assertThat(nicknamesIn(viewOfMarc)).containsExactly("Marc", "Cleo");
      assertThat(selfIn(viewOfMarc)).isEqualTo("Marc");
      assertThat(nicknamesIn(teamOf(viewOfMarc, "RED"))).containsExactly("Marc");
      assertThat(playerIn(viewOfMarc, "Marc").get("admin").asBoolean()).isTrue();
      assertThat(playerIn(viewOfMarc, "Marc").get("connected").asBoolean()).isTrue();
    }
  }

  @Test
  void seatOfAnAbsentPlayerCannotBeTakenUnderTheNicknameAndStillAwaitsItsOwnBrowser()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var otherBrowser = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port);
        var marcAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      marc.joinRoom(code, "Marc", "BLUE");
      anna.nextMessage();
      marc.loseConnection();
      anna.nextMessage();

      JsonNode reply = otherBrowser.joinRoom(code, "Marc", "RED");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dieser Name ist schon vergeben.");
      JsonNode viewOfMarc = marcAgain.returnToSeat(marc.sessionKey());
      assertThat(selfIn(viewOfMarc)).isEqualTo("Marc");
      assertThat(nicknamesIn(teamOf(viewOfMarc, "BLUE"))).containsExactly("Marc");
    }
  }

  @Test
  void browserWhoseSessionKeyHoldsNoSeatIsToldThatItSitsInNoRoom() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.returnToSeat("made-up-key");

      assertThat(reply.get("type").asString()).isEqualTo("roomLeft");
    }
  }

  @Test
  void browserThatAsksForItsSeatWithoutASessionKeyIsToldThatItSitsInNoRoom() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"returnToSeat"}
          """);

      assertThat(visitor.nextMessage().get("type").asString()).isEqualTo("roomLeft");
    }
  }

  @Test
  void browserThatOpensTheLinkOfAnotherRoomIsNotTakenBackAndKeepsItsSeatForLater()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var annaWithTheOtherLink = BrowserConnection.open(port)) {
      String roomOfAnna = anna.openRoom("Anna");
      String roomOfBen = ben.openRoom("Ben");

      returnTo(roomOfBen, annaWithTheOtherLink, anna.sessionKey());

      assertThat(annaWithTheOtherLink.nextMessage().get("message").asString())
          .isEqualTo("Dein Platz ist in einem anderen Raum.");
      assertThat(annaWithTheOtherLink.joinRoom(roomOfBen, "Anna", "BLUE").get("code").asString())
          .isEqualTo(roomOfBen);
      try (var annaWithTheOldLink = BrowserConnection.open(port)) {
        returnTo(roomOfAnna.toLowerCase(), annaWithTheOldLink, anna.sessionKey());

        assertThat(annaWithTheOldLink.nextMessage().get("code").asString()).isEqualTo(roomOfAnna);
      }
    }
  }

  private static void returnTo(String roomCode, BrowserConnection browser, String sessionKey)
      throws Exception {
    browser.send(
        """
        {"type":"returnToSeat","sessionKey":"%s","roomCode":"%s"}
        """
            .formatted(sessionKey, roomCode));
  }

  @Test
  void sessionKeyOfAPlayerWhoLeftTheRoomNoLongerLeadsToASeat() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      ben.send(
          """
          {"type":"leaveRoom"}
          """);
      ben.nextMessage();

      JsonNode reply = benAgain.returnToSeat(ben.sessionKey());

      assertThat(reply.get("type").asString()).isEqualTo("roomLeft");
    }
  }
}

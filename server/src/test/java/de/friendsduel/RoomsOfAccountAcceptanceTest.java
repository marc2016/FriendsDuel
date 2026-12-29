package de.friendsduel;

import static de.friendsduel.RoomViews.adminsIn;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.RoomRegistry;
import java.util.List;
import java.util.stream.StreamSupport;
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
class RoomsOfAccountAcceptanceTest {

  private static final String NO_SEAT = "In diesem Raum hast du keinen Platz mehr.";

  @LocalServerPort private int port;
  @Autowired private RoomRegistry rooms;

  @Test
  void aSignedInPlayerSeesTheRoomsWithAnOwnSeatOnAnotherDeviceTheOneUsedLastFirst()
      throws Exception {
    try (var phone = BrowserConnection.open(port);
        var tablet = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var stranger = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      stranger.openRoom("Zoe");
      phone.register("marc_l", "geheim12");
      String own = phone.openRoom("Marc");
      String ofAnna = anna.openRoom("Anna");
      tablet.signIn("marc_l", "geheim12");
      tablet.joinRoom(ofAnna, "Marc", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      tablet.nextViewOfARound();
      laptop.signIn("marc_l", "geheim12");

      List<JsonNode> shown = roomsOf(laptop);

      assertThat(shown)
          .extracting(room -> room.get("code").asString())
          .containsExactly(ofAnna, own);
      assertThat(shown.get(0).get("phase").asString()).isEqualTo("ROUND");
      assertThat(shown.get(0).get("game").asString()).isEqualTo("Testrunde");
      assertThat(shown.get(0).get("others").get(0).asString()).isEqualTo("Anna");
      assertThat(shown.get(0).get("closable").asBoolean()).isFalse();
      assertThat(shown.get(1).get("phase").asString()).isEqualTo("LOBBY");
      assertThat(shown.get(1).get("game").isNull()).isTrue();
      assertThat(shown.get(1).get("others").size()).isZero();
      assertThat(shown.get(1).get("closable").asBoolean()).isTrue();
    }
  }

  @Test
  void aGuestWhoAsksForOwnRoomsGetsNoAnswer() throws Exception {
    try (var guest = BrowserConnection.open(port)) {
      guest.send("{\"type\":\"showRoomsOfAccount\"}");

      guest.expectNoFurtherMessage();
    }
  }

  @Test
  void enteringAnOwnRoomMovesTheSeatWithTeamAndRoleToTheNewDevice() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");
      String code = phone.openRoom("Marc");
      laptop.signIn("marc_l", "geheim12");

      enter(laptop, code);

      JsonNode view = laptop.nextView();
      assertThat(selfIn(view)).isEqualTo("Marc");
      assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Marc");
      assertThat(adminsIn(view)).containsExactly("Marc");
      assertThat(phone.nextMessageOfType("seatMovedAway")).isNotNull();
      laptop.loseConnection();
      try (var laptopAgain = BrowserConnection.open(port)) {
        assertThat(laptopAgain.returnToSeat(laptop.sessionKey()).get("type").asString())
            .isEqualTo("roomView");
      }
    }
  }

  @Test
  void enteringARoomWithoutAnOwnSeatIsRejectedAlikeWhetherThereIsSuchARoomOrNot() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port)) {
      String ofAnna = anna.openRoom("Anna");
      marc.register("marc_l", "geheim12");

      enter(marc, ofAnna);
      assertThat(marc.nextRejection().get("message").asString()).isEqualTo(NO_SEAT);
      enter(marc, "?????");
      assertThat(marc.nextRejection().get("message").asString()).isEqualTo(NO_SEAT);
      marc.send("{\"type\":\"enterRoomOfAccount\"}");
      assertThat(marc.nextRejection().get("message").asString()).isEqualTo(NO_SEAT);
    }
  }

  @Test
  void theRoomAdminClosesTheRoomFromOutsideAndEveryoneInItIsTold() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");
      String code = phone.openRoom("Marc");
      ben.joinRoom(code, "Ben", "BLUE");
      laptop.signIn("marc_l", "geheim12");

      close(laptop, code);

      assertThat(laptop.nextMessageOfType("roomsOfAccount").get("rooms").size()).isZero();
      assertThat(ben.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(phone.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(rooms.contains(code)).isFalse();
    }
  }

  @Test
  void aPlayerWhoIsNotTheRoomAdminCannotCloseTheRoomFromOutside() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      String ofAnna = anna.openRoom("Anna");
      phone.register("marc_l", "geheim12");
      phone.joinRoom(ofAnna, "Marc", "BLUE");
      laptop.signIn("marc_l", "geheim12");

      close(laptop, ofAnna);

      assertThat(laptop.nextRejection()).isNotNull();
      assertThat(rooms.contains(ofAnna)).isTrue();
    }
  }

  @Test
  void aRoomRunWithoutPlayingIsListedAndCanBeRunOnAnotherDeviceAndClosed() throws Exception {
    try (var television = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      television.register("marc_l", "geheim12");
      String code = openWithoutPlaying(television);
      laptop.signIn("marc_l", "geheim12");

      List<JsonNode> shown = roomsOf(laptop);
      assertThat(shown).extracting(room -> room.get("code").asString()).containsExactly(code);
      assertThat(shown.getFirst().get("others").size()).isZero();
      assertThat(shown.getFirst().get("closable").asBoolean()).isTrue();

      enter(laptop, code);
      JsonNode director = laptop.nextView().get("directors").get(0);
      assertThat(director.get("self").asBoolean()).isTrue();
      assertThat(director.get("admin").asBoolean()).isTrue();
      assertThat(television.nextMessageOfType("seatMovedAway")).isNotNull();

      close(television, code);
      assertThat(laptop.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(rooms.contains(code)).isFalse();
    }
  }

  @Test
  void whoRunsTheRoomAtTheTelevisionAndPlaysByPhoneSeesItOnceEntersTheSeatAndMayClose()
      throws Exception {
    try (var television = BrowserConnection.open(port);
        var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      television.register("marc_l", "geheim12");
      String code = openWithoutPlaying(television);
      phone.signIn("marc_l", "geheim12");
      phone.joinRoom(code, "Marc", "RED");
      laptop.signIn("marc_l", "geheim12");

      List<JsonNode> shown = roomsOf(laptop);
      assertThat(shown).hasSize(1);
      assertThat(shown.getFirst().get("others").size()).isZero();
      assertThat(shown.getFirst().get("closable").asBoolean()).isTrue();

      enter(laptop, code);
      assertThat(selfIn(laptop.nextView())).isEqualTo("Marc");
      assertThat(phone.nextMessageOfType("seatMovedAway")).isNotNull();

      close(phone, code);
      assertThat(television.nextMessageOfType("roomClosed")).isNotNull();
    }
  }

  @Test
  void aRoomStaysListedWhenItsRoomAdminStopsPlayingAndGoesOnceTheAccountSignsOutThere()
      throws Exception {
    try (var television = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      television.register("marc_l", "geheim12");
      String code = television.openRoom("Marc");
      laptop.signIn("marc_l", "geheim12");

      television.send("{\"type\":\"stopPlaying\"}");
      television.nextViewWhere(view -> !view.get("directors").isEmpty());
      assertThat(roomsOf(laptop))
          .extracting(room -> room.get("code").asString())
          .containsExactly(code);

      television.send("{\"type\":\"signOut\"}");
      television.nextMessageOfType("signedOut");
      assertThat(roomsOf(laptop)).isEmpty();
    }
  }

  private static String openWithoutPlaying(BrowserConnection device) throws Exception {
    device.send("{\"type\":\"openRoomWithoutPlaying\",\"game\":null}");
    return device.nextView().get("code").asString();
  }

  private static void enter(BrowserConnection device, String code) throws Exception {
    device.send("{\"type\":\"enterRoomOfAccount\",\"code\":\"%s\"}".formatted(code));
  }

  private static void close(BrowserConnection device, String code) throws Exception {
    device.send("{\"type\":\"closeRoomOfAccount\",\"code\":\"%s\"}".formatted(code));
  }

  private static List<JsonNode> roomsOf(BrowserConnection device) throws Exception {
    device.send("{\"type\":\"showRoomsOfAccount\"}");
    return StreamSupport.stream(
            device.nextMessageOfType("roomsOfAccount").get("rooms").spliterator(), false)
        .toList();
  }
}

package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Avatar;
import java.util.ArrayList;
import java.util.Locale;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class JoinRoomAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String AFRO_WITH_SUNGLASSES =
      """
      {"build":"ROUND","skin":"DEEP","hair":"AFRO","hairColour":"PINK","top":"JACKET",\
      "topColour":"BLUE","extras":["BEARD","SUNGLASSES"]}\
      """;

  @LocalServerPort private int port;

  @Test
  void enteringTheCodeOfARoomLeadsToTheJoinPageOfThatRoom() throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode reply = visitor.findRoom(code);

      assertThat(reply.get("type").asString()).isEqualTo("roomFound");
      assertThat(reply.get("code").asString()).isEqualTo(code);
    }
  }

  @Test
  void enteringTheCodeInLowerCaseLeadsToTheJoinPageOfThatRoom() throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");
      assertThat(code).isUpperCase();

      JsonNode reply = visitor.findRoom(code.toLowerCase(Locale.ROOT));

      assertThat(reply.get("type").asString()).isEqualTo("roomFound");
      assertThat(reply.get("code").asString()).isEqualTo(code);
    }
  }

  @Test
  void enteringACodeWithoutARoomIsAnsweredWithAnUnderstandableMessage() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.findRoom("NOROOM");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).contains("Diesen Raum gibt es nicht");
    }
  }

  @Test
  void visitorWithAFreeNicknameBecomesAPlayerWhomAllOtherParticipantsSee() throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode ownView = visitor.joinRoom(code, "Ben", "BLUE");

      assertThat(ownView.get("type").asString()).isEqualTo("roomView");
      assertThat(ownView.get("code").asString()).isEqualTo(code);
      assertThat(nicknamesIn(ownView)).containsExactly("Anna", "Ben");
      assertThat(selfIn(ownView)).isEqualTo("Ben");
      JsonNode viewOfAdmin = admin.nextMessage();
      assertThat(nicknamesIn(viewOfAdmin)).containsExactly("Anna", "Ben");
      assertThat(selfIn(viewOfAdmin)).isEqualTo("Anna");
    }
  }

  @Test
  void everyoneIncludingTheSpectatorViewSeesAVisitorWhoJoinsWithAfroAndSunglasses()
      throws Exception {
    try (var admin = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");
      screen.watchRoom(code);
      skipViews(1, admin);

      visitor.joinRoomWithAvatar(code, "Ben", "BLUE", AFRO_WITH_SUNGLASSES);

      JsonNode figureSeenByAnna = playerIn(admin.nextMessage(), "Ben").get("avatar");
      JsonNode figureSeenByTheScreen = playerIn(screen.nextMessage(), "Ben").get("avatar");
      for (JsonNode figure : new JsonNode[] {figureSeenByAnna, figureSeenByTheScreen}) {
        assertThat(figure.get("hair").asString()).isEqualTo("AFRO");
        assertThat(figure.get("extras").valueStream().map(JsonNode::asString))
            .contains("SUNGLASSES");
        assertThat(figure).isEqualTo(JSON.readTree(AFRO_WITH_SUNGLASSES));
      }
    }
  }

  @Test
  void joiningWithAHairstyleTheKitDoesNotOfferIsRejectedWithoutASeat() throws Exception {
    assertJoiningIsRejectedWithoutASeat(AFRO_WITH_SUNGLASSES.replace("AFRO", "DREADLOCKS"));
  }

  @Test
  void joiningWithMarkupInAColourIsRejectedAndTheMarkupReachesNoDevice() throws Exception {
    String markup = "<img src=x onerror=alert(1)>";
    try (var admin = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");
      screen.watchRoom(code);

      JsonNode reply =
          visitor.joinRoomWithAvatar(
              code,
              "Ben",
              "BLUE",
              AFRO_WITH_SUNGLASSES.replace("\"BLUE\"", "\"%s\"".formatted(markup)));
      waitUntilBothDevicesSawAJoinWithoutMarkup(visitor, code, admin, screen);

      assertThat(reply.get("message").asString()).isEqualTo("Diese Figur gibt es so nicht.");
      assertThat(admin.everythingReceived()).noneMatch(message -> message.contains("<img"));
      assertThat(screen.everythingReceived()).noneMatch(message -> message.contains("<img"));
      assertThat(reply.toString()).doesNotContain("<img");
    }
  }

  @Test
  void joiningWithGlassesAndSunglassesAtOnceIsRejectedWithoutASeat() throws Exception {
    assertJoiningIsRejectedWithoutASeat(AFRO_WITH_SUNGLASSES.replace("\"BEARD\"", "\"GLASSES\""));
  }

  @Test
  void joiningWithMoreExtrasThanTheKitOffersIsRejectedWithoutASeat() throws Exception {
    assertJoiningIsRejectedWithoutASeat(
        AFRO_WITH_SUNGLASSES.replace(
            "[\"BEARD\",\"SUNGLASSES\"]", "[\"BEARD\",\"SUNGLASSES\",\"FRECKLES\",\"BEARD\"]"));
  }

  @Test
  void joiningWithAnOverlongPartIsRejectedWithoutASeat() throws Exception {
    assertJoiningIsRejectedWithoutASeat(AFRO_WITH_SUNGLASSES.replace("AFRO", "AFRO".repeat(1000)));
  }

  @Test
  void visitorWhoJoinsWithoutAFigureIsAPlayerWhomEveryoneSeesWithAFigureOfTheKit()
      throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode ownView = visitor.joinRoom(code, "Ben", "BLUE");

      assertThat(nicknamesIn(ownView)).containsExactly("Anna", "Ben");
      JsonNode figure = playerIn(admin.nextMessage(), "Ben").get("avatar");
      assertThat(JSON.treeToValue(figure, Avatar.class)).isNotNull();
    }
  }

  @Test
  void visitorWhoChoosesATeamWhenJoiningAppearsInThatTeamForEveryone() throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode ownView = visitor.joinRoom(code, "Ben", "BLUE");

      assertThat(nicknamesIn(teamOf(ownView, "BLUE"))).containsExactly("Ben");
      assertThat(nicknamesIn(teamOf(admin.nextMessage(), "BLUE"))).containsExactly("Ben");
    }
  }

  @Test
  void joiningWithANicknameThatAPlayerInTheRoomAlreadyHasIsRejectedAsTaken() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = marc.openRoom("Marc");

      JsonNode reply = visitor.joinRoom(code, "Marc", "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dieser Name ist schon vergeben.");
    }
  }

  @Test
  void joiningWithTheSameNicknameInAnotherSpellingIsRejectedAsTaken() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = marc.openRoom("Marc");

      JsonNode reply = visitor.joinRoom(code, "marc ", "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dieser Name ist schon vergeben.");
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"M", "Einundzwanzig Zeichen"})
  void joiningWithANicknameOfInvalidLengthIsRejectedWithTheAllowedLength(String nickname)
      throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode reply = visitor.joinRoom(code, nickname, "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).contains("2 bis 20 Zeichen");
    }
  }

  @Test
  void joiningWithANicknameOfOnlySpacesIsRejectedWithTheAllowedLength() throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode reply = visitor.joinRoom(code, "     ", "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).contains("2 bis 20 Zeichen");
    }
  }

  @Test
  void joiningARoomThatAlreadyHasTwelvePlayersIsRejectedAsFull() throws Exception {
    var players = new ArrayList<BrowserConnection>();
    try (var visitor = BrowserConnection.open(port)) {
      players.add(BrowserConnection.open(port));
      String code = players.getFirst().openRoom("Spieler 1");
      for (int number = 2; number <= 12; number++) {
        players.add(BrowserConnection.open(port));
        players.getLast().joinRoom(code, "Spieler " + number, "RED");
      }

      JsonNode reply = visitor.joinRoom(code, "Ben", "BLUE");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Der Raum ist voll.");
    } finally {
      for (BrowserConnection player : players) {
        player.close();
      }
    }
  }

  private static void waitUntilBothDevicesSawAJoinWithoutMarkup(
      BrowserConnection visitor, String code, BrowserConnection admin, BrowserConnection screen)
      throws Exception {
    visitor.joinRoom(code, "Ben", "BLUE");
    admin.nextMessage();
    screen.nextMessage();
  }

  private void assertJoiningIsRejectedWithoutASeat(String avatarJson) throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = admin.openRoom("Anna");

      JsonNode reply = visitor.joinRoomWithAvatar(code, "Ben", "BLUE", avatarJson);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Diese Figur gibt es so nicht.");
      assertThat(nicknamesIn(visitor.joinRoom(code, "Ben", "BLUE"))).containsExactly("Anna", "Ben");
    }
  }
}

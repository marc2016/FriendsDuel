package de.friendsduel;

import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.Locale;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class JoinRoomAcceptanceTest {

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
}

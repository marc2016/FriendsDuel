package de.friendsduel;

import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class OpenRoomAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void visitorOpensRoomAndBecomesPlayerInChosenTeamAndRoomAdmin() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"openRoom","nickname":"Marc","team":"BLUE"}
          """);

      JsonNode view = visitor.nextMessage();

      assertThat(view.get("type").asString()).isEqualTo("roomView");
      assertThat(view.get("phase").asString()).isEqualTo("LOBBY");
      JsonNode blueTeam = teamOf(view, "BLUE");
      assertThat(blueTeam.get("players")).hasSize(1);
      JsonNode self = blueTeam.get("players").get(0);
      assertThat(self.get("nickname").asString()).isEqualTo("Marc");
      assertThat(self.get("self").asBoolean()).isTrue();
      assertThat(self.get("admin").asBoolean()).isTrue();
      assertThat(teamOf(view, "RED").get("players")).isEmpty();
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"M", "Einundzwanzig Zeichen"})
  void openingWithNicknameOfInvalidLengthIsRejectedWithTheAllowedLength(String nickname)
      throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"openRoom","nickname":"%s","team":"RED"}
          """
              .formatted(nickname));

      JsonNode reply = visitor.nextMessage();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).contains("2 bis 20 Zeichen");
    }
  }

  @Test
  void openingWithoutChoosingATeamIsRejectedAndAsksForATeam() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"openRoom","nickname":"Marc"}
          """);

      JsonNode reply = visitor.nextMessage();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Bitte wähle ein Team.");
    }
  }

  @Test
  void severalRoomsExistSideBySideAndEachShowsOnlyItsOwnPlayers() throws Exception {
    try (var firstVisitor = BrowserConnection.open(port);
        var otherVisitor = BrowserConnection.open(port)) {
      firstVisitor.send(
          """
          {"type":"openRoom","nickname":"Anna","team":"RED"}
          """);
      JsonNode firstRoom = firstVisitor.nextMessage();

      otherVisitor.send(
          """
          {"type":"openRoom","nickname":"Ben","team":"RED"}
          """);
      JsonNode otherRoom = otherVisitor.nextMessage();

      assertThat(firstRoom.get("code").asString())
          .isNotBlank()
          .isNotEqualTo(otherRoom.get("code").asString());
      assertThat(nicknamesIn(firstRoom)).containsExactly("Anna");
      assertThat(nicknamesIn(otherRoom)).containsExactly("Ben");
    }
  }
}

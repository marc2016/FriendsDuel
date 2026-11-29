package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.RoomRegistry;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class OpenRoomAcceptanceTest {

  @LocalServerPort private int port;
  @Autowired private RoomRegistry rooms;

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
  void openingWithNicknameOfInvalidLengthCreatesNoRoomAndTellsTheAllowedLength(String nickname)
      throws Exception {
    int roomsBefore = rooms.count();
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"openRoom","nickname":"%s","team":"RED"}
          """
              .formatted(nickname));

      JsonNode reply = visitor.nextMessage();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).contains("2 bis 20 Zeichen");
      assertThat(rooms.count()).isEqualTo(roomsBefore);
    }
  }

  @Test
  void openingWithoutChoosingATeamCreatesNoRoomAndAsksForATeam() throws Exception {
    int roomsBefore = rooms.count();
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(
          """
          {"type":"openRoom","nickname":"Marc"}
          """);

      JsonNode reply = visitor.nextMessage();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Bitte wähle ein Team.");
      assertThat(rooms.count()).isEqualTo(roomsBefore);
    }
  }

  @Test
  void severalRoomsExistSideBySideAndEachShowsOnlyItsOwnPlayers() throws Exception {
    int roomsBefore = rooms.count();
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

      assertThat(rooms.count()).isEqualTo(roomsBefore + 2);
      assertThat(firstRoom.get("code").asString())
          .isNotBlank()
          .isNotEqualTo(otherRoom.get("code").asString());
      assertThat(nicknamesIn(firstRoom)).containsExactly("Anna");
      assertThat(nicknamesIn(otherRoom)).containsExactly("Ben");
    }
  }

  private static List<String> nicknamesIn(JsonNode view) {
    List<String> nicknames = new ArrayList<>();
    for (JsonNode team : view.get("teams")) {
      for (JsonNode player : team.get("players")) {
        nicknames.add(player.get("nickname").asString());
      }
    }
    return nicknames;
  }

  private static JsonNode teamOf(JsonNode view, String teamId) {
    for (JsonNode team : view.get("teams")) {
      if (team.get("id").asString().equals(teamId)) {
        return team;
      }
    }
    throw new AssertionError("no team " + teamId + " in " + view);
  }
}

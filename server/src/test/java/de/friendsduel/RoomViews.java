package de.friendsduel;

import java.util.List;
import tools.jackson.databind.JsonNode;

final class RoomViews {

  private RoomViews() {}

  static List<String> nicknamesIn(JsonNode viewOrTeam) {
    return viewOrTeam.findValuesAsString("nickname");
  }

  static String selfIn(JsonNode view) {
    for (JsonNode team : view.get("teams")) {
      for (JsonNode player : team.get("players")) {
        if (player.get("self").asBoolean()) {
          return player.get("nickname").asString();
        }
      }
    }
    throw new AssertionError("nobody is marked as self in " + view);
  }

  static JsonNode playerIn(JsonNode view, String nickname) {
    for (JsonNode team : view.get("teams")) {
      for (JsonNode player : team.get("players")) {
        if (player.get("nickname").asString().equals(nickname)) {
          return player;
        }
      }
    }
    throw new AssertionError("no player " + nickname + " in " + view);
  }

  static JsonNode teamOf(JsonNode view, String teamId) {
    for (JsonNode team : view.get("teams")) {
      if (team.get("id").asString().equals(teamId)) {
        return team;
      }
    }
    throw new AssertionError("no team " + teamId + " in " + view);
  }
}

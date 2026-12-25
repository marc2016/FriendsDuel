package de.friendsduel;

import java.util.ArrayList;
import java.util.List;
import tools.jackson.databind.JsonNode;

final class RoomViews {

  private RoomViews() {}

  static List<String> nicknamesIn(JsonNode viewOrTeam) {
    return viewOrTeam.findValuesAsString("nickname");
  }

  static List<String> offeredRoundTypesIn(JsonNode view) {
    return view.get("roundTypes")
        .valueStream()
        .filter(roundType -> roundType.get("offered").asBoolean())
        .map(roundType -> roundType.get("id").asString())
        .toList();
  }

  static boolean tmdbPostersOfferedIn(JsonNode view) {
    return view.get("roundTypes")
        .valueStream()
        .filter(roundType -> roundType.get("id").asString().equals("posterRound"))
        .findFirst()
        .orElseThrow()
        .get("settingsChoices")
        .get("tmdb")
        .asBoolean();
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

  static List<String> adminsIn(JsonNode view) {
    var admins = new ArrayList<String>();
    for (JsonNode team : view.get("teams")) {
      for (JsonNode player : team.get("players")) {
        if (player.get("admin").asBoolean()) {
          admins.add(player.get("nickname").asString());
        }
      }
    }
    return admins;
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

  static int pointsOf(JsonNode view, String team) {
    for (JsonNode score : view.get("match").get("scores")) {
      if (score.get("team").asString().equals(team)) {
        return score.get("points").asInt();
      }
    }
    throw new AssertionError("no score of team " + team + " in " + view);
  }

  static List<Integer> pointsOfEntriesIn(JsonNode view) {
    return view.get("playlist")
        .valueStream()
        .map(entry -> entry.get("settings").get("points").asInt())
        .toList();
  }

  static JsonNode contentOfRoundIn(JsonNode view) {
    return view.get("match").get("round").get("content");
  }
}

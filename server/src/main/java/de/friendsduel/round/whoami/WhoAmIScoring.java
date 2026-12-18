package de.friendsduel.round.whoami;

import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

final class WhoAmIScoring {

  private WhoAmIScoring() {}

  static int pointsFor(WhoAmISettings settings, int questionsUsed) {
    return settings.basePoints()
        + settings.pointsPerSpareQuestion() * (settings.questionsPerPlayer() - questionsUsed);
  }

  static Map<Team, Integer> teamPoints(Map<Team, List<Integer>> playerPoints) {
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    playerPoints.forEach((team, scored) ->
        points.put(
            team,
            (int) Math.round(scored.stream().mapToInt(Integer::intValue).average().orElse(0))));
    return Map.copyOf(points);
  }
}

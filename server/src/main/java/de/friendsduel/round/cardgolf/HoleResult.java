package de.friendsduel.round.cardgolf;

import de.friendsduel.room.Team;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;

/**
 * The outcome of one hole.
 *
 * @param averages strokes per player, without a team that has no player left
 * @param winners the team with the fewer strokes per player, both when they are even
 */
record HoleResult(Map<Team, Double> averages, List<Team> winners, Map<Team, Integer> points) {

  static HoleResult of(Map<Team, List<Golfer>> golfers, int points) {
    Map<Team, Double> averages = new EnumMap<>(Team.class);
    golfers.forEach((team, players) -> {
      OptionalDouble average = players.stream().mapToInt(Golfer::strokes).average();
      average.ifPresent(strokes -> averages.put(team, strokes));
    });
    double fewest =
        averages.values().stream().mapToDouble(Double::doubleValue).min().orElse(Double.NaN);
    List<Team> winners =
        Arrays.stream(Team.values())
            .filter(team -> averages.containsKey(team) && averages.get(team) == fewest)
            .toList();
    Map<Team, Integer> scored = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      scored.put(team, winners.contains(team) ? points : 0);
    }
    return new HoleResult(Map.copyOf(averages), winners, Map.copyOf(scored));
  }
}

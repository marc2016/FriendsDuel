package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.pixelsnakes.HeatResult.SnakeLength;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;

/**
 * The result at the final whistle: the team with the larger average length gets the points, both on
 * a tie, the other team if one has no player left; the team of the longest snake the bonus, each
 * team once.
 */
final class Scoring {

  private Scoring() {}

  static HeatResult score(
      List<Snake> snakes, Map<Nickname, Team> players, PixelSnakesSettings settings) {
    List<SnakeLength> lengths = new ArrayList<>();
    for (Snake snake : snakes) {
      Team team = players.get(snake.player());
      if (team != null) {
        lengths.add(new SnakeLength(snake.player().value(), team, snake.length()));
      }
    }
    lengths.sort(Comparator.comparingInt(SnakeLength::length).reversed());
    Map<Team, Double> averages = new EnumMap<>(Team.class);
    Map<Team, Double> exact = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      OptionalDouble average =
          lengths.stream().filter(l -> l.team() == team).mapToInt(SnakeLength::length).average();
      if (average.isPresent()) {
        exact.put(team, average.getAsDouble());
        averages.put(team, Math.round(average.getAsDouble() * 10) / 10.0);
      }
    }
    double best = exact.values().stream().mapToDouble(Double::doubleValue).max().orElse(0);
    List<Team> winners =
        exact.entrySet().stream()
            .filter(entry -> Math.abs(entry.getValue() - best) < 1e-9)
            .map(Map.Entry::getKey)
            .sorted()
            .toList();
    int longestLength = lengths.isEmpty() ? 0 : lengths.getFirst().length();
    List<SnakeLength> longest =
        lengths.stream().filter(length -> length.length() == longestLength).toList();
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      int sum = winners.contains(team) ? settings.points() : 0;
      if (longest.stream().anyMatch(length -> length.team() == team)) {
        sum += settings.bonus();
      }
      points.put(team, sum);
    }
    return new HeatResult(
        List.copyOf(lengths),
        Map.copyOf(averages),
        winners,
        longest.stream().map(SnakeLength::nickname).toList(),
        Map.copyOf(points));
  }
}

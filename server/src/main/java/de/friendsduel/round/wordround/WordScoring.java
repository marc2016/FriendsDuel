package de.friendsduel.round.wordround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

final class WordScoring {

  private static final int ONLY_ANSWER = 20;
  private static final int OWN_ANSWER = 10;
  private static final int SHARED_ANSWER = 5;

  private WordScoring() {}

  static List<Cell> scored(List<Cell> cells) {
    return cells.stream().map(cell -> cell.scoring(pointsFor(cell, cells))).toList();
  }

  private static int pointsFor(Cell cell, List<Cell> cells) {
    if (!cell.isValid()) {
      return 0;
    }
    List<Cell> sameCategory =
        cells.stream()
            .filter(other -> other.category() == cell.category() && other.isValid())
            .toList();
    if (sameCategory.size() == 1) {
      return ONLY_ANSWER;
    }
    boolean shared =
        sameCategory.stream()
            .anyMatch(
                other -> other.number() != cell.number() && other.group().equals(cell.group()));
    return shared ? SHARED_ANSWER : OWN_ANSWER;
  }

  static int pointsOf(Nickname player, List<Cell> scored) {
    return scored.stream()
        .filter(cell -> cell.player().equals(player))
        .mapToInt(Cell::points)
        .sum();
  }

  static Map<Team, Integer> teamPoints(List<Cell> scored, Map<Team, List<Nickname>> participants) {
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    participants.forEach((team, players) -> points.put(team, averageOf(players, scored)));
    return Map.copyOf(points);
  }

  private static int averageOf(List<Nickname> players, List<Cell> scored) {
    double average =
        players.stream().mapToInt(player -> pointsOf(player, scored)).average().orElse(0);
    return (int) Math.round(average);
  }
}

package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Collection;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/** The points of a pass per team. */
final class UndercoverScoring {

  private UndercoverScoring() {}

  /**
   * @param remaining the players of each team that are still in the round, spy included
   * @param votes the valid votes
   * @param spyWins the spy was not unmasked or guessed the word of the majority
   */
  static Map<Team, Integer> pointsOf(
      Nickname spy,
      Map<Team, List<Nickname>> remaining,
      Collection<Vote> votes,
      boolean spyWins,
      int points) {
    Map<Team, Integer> scored = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      List<Nickname> players = remaining.getOrDefault(team, List.of());
      if (spyWins) {
        scored.put(team, players.contains(spy) ? points : 0);
        continue;
      }
      List<Nickname> majority = players.stream().filter(player -> !player.equals(spy)).toList();
      long right =
          votes.stream()
              .filter(vote -> vote.suspect().equals(spy) && majority.contains(vote.voter()))
              .count();
      scored.put(team, majority.isEmpty() ? 0 : rounded(points * right, majority.size()));
    }
    return Map.copyOf(scored);
  }

  static Map<Team, Integer> none() {
    return Map.of(Team.RED, 0, Team.BLUE, 0);
  }

  /** Rounds half up, as merchants do. */
  private static int rounded(long numerator, int denominator) {
    return (int) ((2 * numerator + denominator) / (2L * denominator));
  }
}

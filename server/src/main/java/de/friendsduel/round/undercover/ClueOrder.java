package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Who gives clues in which order: one of each team in turn, the starting team alternates. */
final class ClueOrder {

  private ClueOrder() {}

  /** {@code pass} counts from 0: in the first pass team red begins, in the second team blue. */
  static List<Nickname> of(Map<Team, List<Nickname>> teams, int pass, Set<Nickname> removed) {
    Team first = pass % 2 == 0 ? Team.RED : Team.BLUE;
    Team second = first == Team.RED ? Team.BLUE : Team.RED;
    List<Nickname> firstPlayers = remaining(teams.getOrDefault(first, List.of()), removed);
    List<Nickname> secondPlayers = remaining(teams.getOrDefault(second, List.of()), removed);
    List<Nickname> order = new ArrayList<>();
    for (int i = 0; i < Math.max(firstPlayers.size(), secondPlayers.size()); i++) {
      if (i < firstPlayers.size()) {
        order.add(firstPlayers.get(i));
      }
      if (i < secondPlayers.size()) {
        order.add(secondPlayers.get(i));
      }
    }
    return List.copyOf(order);
  }

  private static List<Nickname> remaining(List<Nickname> players, Set<Nickname> removed) {
    return players.stream().filter(player -> !removed.contains(player)).toList();
  }
}

package de.friendsduel.round.taboo;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.SplittableRandom;

/** The order of the turns: the teams take turns, and in each team the explainer goes round. */
final class TurnPlan {

  private static final int FEWEST_PLAYERS = 2;

  private TurnPlan() {}

  /** The team that starts, drawn with the seed of the round. */
  static Team startingTeam(Map<Team, List<Nickname>> teams, long seed) {
    return new SplittableRandom(seed).nextBoolean() ? Team.RED : Team.BLUE;
  }

  /**
   * All turns from the given slot on. Slot {@code s} belongs to the starting team when even, and it
   * is that team's {@code s / 2}-th turn, explained by the player at that place of the team's
   * remaining players. Turns of a team with fewer than two remaining players are left out.
   */
  static List<TabooTurn> from(
      int firstSlot,
      Map<Team, List<Nickname>> teams,
      Team startingTeam,
      int turnsPerTeam,
      Set<Nickname> removed) {
    List<TabooTurn> turns = new ArrayList<>();
    for (int slot = firstSlot; slot < turnsPerTeam * 2; slot++) {
      Team team = slot % 2 == 0 ? startingTeam : other(startingTeam);
      List<Nickname> remaining =
          teams.getOrDefault(team, List.of()).stream()
              .filter(player -> !removed.contains(player))
              .toList();
      if (remaining.size() >= FEWEST_PLAYERS) {
        turns.add(new TabooTurn(slot, team, remaining.get((slot / 2) % remaining.size())));
      }
    }
    return List.copyOf(turns);
  }

  static Team other(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }
}

package de.friendsduel.round.stackingtower;

import de.friendsduel.room.Team;
import java.util.Arrays;
import java.util.List;

/** The higher tower wins the points, both on a tie; every perfect brick brings the bonus. */
final class StackingTowerScoring {

  private StackingTowerScoring() {}

  static List<Team> winners(StackingTower state) {
    int highest =
        Arrays.stream(Team.values()).mapToInt(t -> state.towerOf(t).height()).max().orElse(0);
    return Arrays.stream(Team.values())
        .filter(team -> state.towerOf(team).height() == highest)
        .toList();
  }

  static int pointsOf(StackingTower state, Team team) {
    int win = winners(state).contains(team) ? state.settings().points() : 0;
    return win + (int) state.towerOf(team).perfect() * state.settings().perfectBonus();
  }
}

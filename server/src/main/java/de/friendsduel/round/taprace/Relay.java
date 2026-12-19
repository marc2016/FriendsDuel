package de.friendsduel.round.taprace;

import de.friendsduel.room.Nickname;
import java.util.ArrayList;
import java.util.List;

/** Who runs which leg of a relay lane; pure functions. */
final class Relay {

  private Relay() {}

  /**
   * As many legs as the larger team has players; the players of a team run them in a circle in the
   * order of the round, in heat n starting with the n-th player.
   */
  static List<Nickname> runnersOf(List<Nickname> team, int legs, int heat) {
    List<Nickname> runners = new ArrayList<>();
    if (team.isEmpty()) {
      return runners;
    }
    for (int leg = 0; leg < legs; leg++) {
      runners.add(team.get((heat - 1 + leg) % team.size()));
    }
    return runners;
  }

  /**
   * Without a removed player: from the current leg on the remaining players of the team take over
   * in the same circle; the legs already run stay as they were. Without anyone left the lane keeps
   * no runner from the current leg on.
   */
  static List<Nickname> withoutPlayer(
      List<Nickname> runners, int currentLeg, List<Nickname> remaining, Nickname removed) {
    if (!runners.contains(removed)) {
      return runners;
    }
    List<Nickname> result = new ArrayList<>(runners.subList(0, currentLeg));
    if (remaining.isEmpty()) {
      return result;
    }
    for (int i = currentLeg; i < runners.size(); i++) {
      Nickname runner = runners.get(i);
      if (!runner.equals(removed)) {
        result.add(runner);
      } else if (result.isEmpty()) {
        result.add(remaining.getFirst());
      } else {
        int previous = remaining.indexOf(result.getLast());
        result.add(remaining.get((previous + 1) % remaining.size()));
      }
    }
    return result;
  }
}

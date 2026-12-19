package de.friendsduel.round.stackingtower;

import de.friendsduel.room.Nickname;
import java.util.List;
import java.util.Set;

/** Who of a team is at turn next: round the team's list, without removed players. */
final class Turns {

  private Turns() {}

  /** The index after {@code current} in {@code members}, or -1 when nobody is left. */
  static int next(List<Nickname> members, Set<Nickname> removed, int current) {
    for (int step = 1; step <= members.size(); step++) {
      int index = Math.floorMod(current + step, members.size());
      if (!removed.contains(members.get(index))) {
        return index;
      }
    }
    return -1;
  }
}

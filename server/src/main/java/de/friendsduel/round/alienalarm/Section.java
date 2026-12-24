package de.friendsduel.round.alienalarm;

import java.util.List;
import java.util.stream.IntStream;

/**
 * The part of the edge that belongs to one attacker, clockwise from {@code from} to {@code to}. It
 * may go on past the upper left corner, so {@code to} can be larger than the whole edge.
 */
public record Section(int from, int to) {

  /** Parts of the same length, laid so that they mirror each other left and right. */
  static List<Section> forAttackers(int attackers) {
    if (attackers == 0) {
      return List.of();
    }
    int edge = AlienAlarmRules.EDGE;
    // Two parts meet at the middle of the upper edge, otherwise one lies around it.
    int start =
        AlienAlarmRules.WIDTH / 2
            - (attackers % 2 == 0 && attackers != 4 ? 0 : edge / attackers / 2);
    return IntStream.range(0, attackers)
        .mapToObj(index ->
            new Section(start + index * edge / attackers, start + (index + 1) * edge / attackers))
        .toList();
  }

  boolean contains(int edge) {
    return Math.floorMod(edge - from, AlienAlarmRules.EDGE) < to - from;
  }
}

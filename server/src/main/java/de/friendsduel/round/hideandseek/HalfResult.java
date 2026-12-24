package de.friendsduel.round.hideandseek;

import de.friendsduel.room.Team;
import java.util.Map;

/**
 * How one half ended.
 *
 * @param seekers the team that was seeking
 * @param hidden how many had hidden
 */
public record HalfResult(Team seekers, int found, int hidden, Map<Team, Integer> points) {

  /**
   * Shares the points by the part of the hiders found, which is fair for teams of unequal size.
   * When nobody is left who hid, there is nothing to share.
   */
  static HalfResult of(Team seekers, int found, int hidden, int points) {
    if (hidden == 0) {
      return new HalfResult(
          seekers, 0, 0, Map.of(seekers, 0, HideAndSeekRules.otherThan(seekers), 0));
    }
    int forSeekers = Math.toIntExact(Math.round((double) points * found / hidden));
    return new HalfResult(
        seekers,
        found,
        hidden,
        Map.of(seekers, forSeekers, HideAndSeekRules.otherThan(seekers), points - forSeekers));
  }
}

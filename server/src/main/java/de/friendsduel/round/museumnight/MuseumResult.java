package de.friendsduel.round.museumnight;

import de.friendsduel.room.Team;
import java.util.Map;

/**
 * How one half ended.
 *
 * @param out how many pictures were brought out
 */
public record MuseumResult(Team sneakers, int out, int total, Map<Team, Integer> points) {

  /** Shares the points by the part of the pictures, which is fair for teams of unequal size. */
  static MuseumResult of(Team sneakers, int out, int total, int points) {
    int forSneakers = Math.toIntExact(Math.round((double) points * out / total));
    return new MuseumResult(
        sneakers,
        out,
        total,
        Map.of(sneakers, forSneakers, MuseumNightRules.otherThan(sneakers), points - forSneakers));
  }
}

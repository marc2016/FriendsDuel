package de.friendsduel.round.hideandseek;

import de.friendsduel.room.Team;
import de.friendsduel.round.walking.WorldEdge;
import java.time.Duration;
import java.time.Instant;

/** The fixed values of hide-and-seek in one place. */
final class HideAndSeekRules {

  static final int TICKS_PER_SECOND = 20;
  static final int HALVES = 2;

  /** In a costume a hider only slides along. */
  static final double PACE_IN_COSTUME = 0.25;

  /** A hider without a costume ducks after standing still for this long. */
  static final int TICKS_UNTIL_DUCKED = 8;

  /** Who is wrong with "Erwischt!" has no light for 3 seconds. */
  static final int DARK_TICKS = 3 * TICKS_PER_SECOND;

  /** The hiders giggle every 20 seconds. */
  static final int GIGGLE_TICKS = 20 * TICKS_PER_SECOND;

  /** A running hider rustles this often. */
  static final int RUSTLE_TICKS = 10;

  static final double CATCH_REACH = 56;

  static final Duration REVEAL_START = Duration.ofSeconds(2);
  static final int THINGS_IN_THE_WHOLE_WORLD = 40;

  private HideAndSeekRules() {}

  static Instant tickAfter(Instant start, int tick) {
    return start.plusMillis(tick * 1000L / TICKS_PER_SECOND);
  }

  static Team otherThan(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  /** How long the camera stays at each hiding place. */
  static Duration revealEach(int hiders) {
    return Duration.ofSeconds(hiders <= 4 ? 3 : 2);
  }

  /** With few players only a part of the world is open, so that they still find each other. */
  static WorldEdge edgeFor(int players) {
    if (players <= 3) {
      return new WorldEdge(480, 34, 240, 360);
    }
    return players <= 6 ? new WorldEdge(16, 34, 16, 360) : World.MAP.edge();
  }
}

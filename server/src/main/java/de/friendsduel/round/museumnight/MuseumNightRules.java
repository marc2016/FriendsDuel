package de.friendsduel.round.museumnight;

import de.friendsduel.room.Team;
import de.friendsduel.round.walking.StepAllowance;
import java.time.Duration;
import java.time.Instant;

/** The fixed values of the night in the museum in one place. */
final class MuseumNightRules {

  static final int TICKS_PER_SECOND = StepAllowance.STEPS_PER_SECOND;
  static final int HALVES = 2;

  static final Duration READY = Duration.ofSeconds(5);
  static final Duration RESULT = Duration.ofSeconds(7);

  static final int MOST_CARRIED = 2;
  static final int HANGING_TICKS = 3 * TICKS_PER_SECOND;

  /** How far from the place of a picture a sneaker can take it down. */
  static final double PICTURE_REACH = 30;

  /** Parts of the full speed. Without a picture a sneaker outruns a guard, with one no more. */
  static final double PACE_OF_A_GUARD = 0.62;

  static final double PACE_OF_A_SNEAKER = 0.7;
  static final double SLOWER_PER_PICTURE = 0.12;

  /** So long in the light of a torch, and a sneaker is caught. */
  static final int CAUGHT_TICKS = TICKS_PER_SECOND;

  static final int OUT_TICKS = 5 * TICKS_PER_SECOND;
  static final int POWER_CUT_TICKS = 5 * TICKS_PER_SECOND;
  static final int ALARM_PAUSE_TICKS = 3 * TICKS_PER_SECOND;

  /** How far a camera turns to each side of its middle, in degrees. */
  static final int CAMERA_SWING = 45;

  static final double TURN_PER_TICK = 2;
  static final double SWEEP_PER_TICK = 1.25;

  private MuseumNightRules() {}

  static int cameras(int sneakers) {
    return Math.clamp(2L + (sneakers + 1) / 2, 3, 5);
  }

  /** How many of the watching team sit at the cameras; the others are guards. */
  static int operators(int watching) {
    return Math.min(3, watching / 2);
  }

  /** A little more for small teams, because few guards leave them more room. */
  static int pictures(int sneakers) {
    return 3 * sneakers + 2;
  }

  /** The more guards, the smaller their torches, because the building stays the same. */
  static double torchReach(int guards) {
    return Math.max(80, 160 - 20.0 * guards);
  }

  static double paceOfASneaker(int carried) {
    return PACE_OF_A_SNEAKER - carried * SLOWER_PER_PICTURE;
  }

  static Instant tickAfter(Instant start, int tick) {
    return start.plusMillis(tick * 1000L / TICKS_PER_SECOND);
  }

  static Team otherThan(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }
}

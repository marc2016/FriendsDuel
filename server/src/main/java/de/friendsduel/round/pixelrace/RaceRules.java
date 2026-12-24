package de.friendsduel.round.pixelrace;

import java.time.Duration;
import java.time.Instant;

/** The fixed values of the race; how a car drives is in {@link Car}. */
final class RaceRules {

  static final int TICKS_PER_SECOND = 20;

  /** Steering that comes later than this many ticks from now is not believed. */
  static final int MOST_AHEAD = 20;

  /** Cars stand in rows of three behind the line. */
  static final int ROW = 3;

  static final double ROW_DEPTH = 22;
  static final double ROW_WIDTH = 15;

  static final double BOX_RADIUS = 11;
  static final int BOX_GONE_TICKS = 4 * TICKS_PER_SECOND;

  static final double OIL_RADIUS = 14;
  static final double BANANA_RADIUS = 11;

  /** A trap falls this far behind the middle of the car. */
  static final double TRAP_BEHIND = 20;

  static final int TRAP_TICKS = 30 * TICKS_PER_SECOND;
  static final int MOST_TRAPS = 20;

  static final int TURBO_TICKS = 2 * TICKS_PER_SECOND;
  static final int SLIP_TICKS = 16;
  static final int SPIN_TICKS = 20;

  /** After a hit no other trap works for this long, so that nobody goes from trap to trap. */
  static final int SAFE_TICKS = 30;

  /** This far from the middle of the road a car is put back on it. */
  static final double LOST = 56;

  static final Duration READY = Duration.ofSeconds(6);
  static final Duration LONGEST_LAP = Duration.ofSeconds(60);
  static final Duration AFTER_THE_FIRST = Duration.ofSeconds(20);
  static final Duration RESULT = Duration.ofSeconds(9);

  private RaceRules() {}

  static Instant tickAfter(Instant start, int tick) {
    return start.plusMillis(tick * 1000L / TICKS_PER_SECOND);
  }
}

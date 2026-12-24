package de.friendsduel.world;

import java.time.Duration;
import java.time.Instant;

/**
 * How many steps a walker may still take. It fills up as fast as a device sends steps, a little
 * faster to forgive a clock that runs ahead, and holds enough to make up for a short dropout.
 */
final class StepAllowance {

  static final double STEPS_PER_SECOND = 20;
  private static final double REFILL_PER_SECOND = STEPS_PER_SECOND * 1.05;
  static final double MOST = 12;

  private double steps = MOST;
  private Instant filled;

  StepAllowance(Instant now) {
    this.filled = now;
  }

  boolean take(Instant now) {
    double seconds = Duration.between(filled, now).toNanos() / 1_000_000_000.0;
    steps = Math.min(MOST, steps + Math.max(0, seconds) * REFILL_PER_SECOND);
    filled = now;
    if (steps < 1) {
      return false;
    }
    steps -= 1;
    return true;
  }
}

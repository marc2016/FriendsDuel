package de.friendsduel.round.hideandseek;

import java.time.Duration;
import java.time.Instant;

/**
 * How many steps a figure may still take. It fills up as fast as a device sends steps, a little
 * faster to forgive a clock that runs ahead, and holds enough to make up for a short dropout.
 */
record StepAllowance(double steps, Instant filled) {

  private static final double REFILL_PER_SECOND = HideAndSeekRules.TICKS_PER_SECOND * 1.05;
  static final double MOST = 12;

  static StepAllowance full(Instant now) {
    return new StepAllowance(MOST, now);
  }

  StepAllowance filledUp(Instant now) {
    double seconds = Duration.between(filled, now).toNanos() / 1_000_000_000.0;
    return new StepAllowance(Math.min(MOST, steps + Math.max(0, seconds) * REFILL_PER_SECOND), now);
  }

  boolean allowsAStep() {
    return steps >= 1;
  }

  StepAllowance afterAStep() {
    return new StepAllowance(steps - 1, filled);
  }
}

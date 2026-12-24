package de.friendsduel.round.walking;

import java.time.Duration;
import java.time.Instant;

/**
 * How many steps a figure may still take. It fills up as fast as a device sends steps, a little
 * faster to forgive a clock that runs ahead, and holds enough to make up for a short dropout.
 */
public record StepAllowance(double steps, Instant filled) {

  /** A device sends this many steps in a second. */
  public static final int STEPS_PER_SECOND = 20;

  private static final double REFILL_PER_SECOND = STEPS_PER_SECOND * 1.05;
  public static final double MOST = 12;

  public static StepAllowance full(Instant now) {
    return new StepAllowance(MOST, now);
  }

  public StepAllowance filledUp(Instant now) {
    double seconds = Duration.between(filled, now).toNanos() / 1_000_000_000.0;
    return new StepAllowance(Math.min(MOST, steps + Math.max(0, seconds) * REFILL_PER_SECOND), now);
  }

  public boolean allowsAStep() {
    return steps >= 1;
  }

  public StepAllowance afterAStep() {
    return new StepAllowance(steps - 1, filled);
  }
}

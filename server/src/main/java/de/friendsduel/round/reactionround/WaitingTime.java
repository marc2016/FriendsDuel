package de.friendsduel.round.reactionround;

import java.time.Duration;
import java.util.SplittableRandom;

/** How long a heat waits for its signal: 2 to 7 seconds, the same for the same seed and heat. */
final class WaitingTime {

  static final int SHORTEST_MILLIS = 2_000;
  static final int LONGEST_MILLIS = 7_000;

  private WaitingTime() {}

  static Duration of(long seed, int heat) {
    long mixed = seed ^ (0x9E3779B97F4A7C15L * (heat + 1));
    return Duration.ofMillis(
        new SplittableRandom(mixed).nextInt(SHORTEST_MILLIS, LONGEST_MILLIS + 1));
  }
}

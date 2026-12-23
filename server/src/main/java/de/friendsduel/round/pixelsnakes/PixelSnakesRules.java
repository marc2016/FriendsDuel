package de.friendsduel.round.pixelsnakes;

import java.time.Duration;
import java.util.List;

/** The fixed values of pixel snakes in one place. */
final class PixelSnakesRules {

  static final int STEPS_PER_SECOND = 6;
  static final int START_LENGTH = 3;

  /** A snake after a crash waits this many steps, 2 seconds. */
  static final int WAIT_STEPS = 12;

  static final int MOST_PLANNED = 2;
  static final int MOST_INPUTS_PER_STEP = 3;

  /** Coins on the field: one per player plus this. */
  static final int EXTRA_COINS = 2;

  static final Duration COUNTDOWN = Duration.ofSeconds(3);
  static final Duration FINAL_WHISTLE = Duration.ofSeconds(8);

  /**
   * Twelve colours, none of them the yellow of the coins. The first six are far apart and go out
   * first, so that up to six snakes are easy to tell apart.
   */
  static final List<String> COLOURS =
      List.of(
          "pink",
          "orange",
          "lime",
          "violet",
          "cyan",
          "white",
          "green",
          "coral",
          "sky",
          "mint",
          "lavender",
          "peach");

  static final int DISTINCT_COLOURS = 6;

  private PixelSnakesRules() {}

  /** Columns and rows of the field for the number of players of the round. */
  static int[] fieldFor(int players) {
    if (players <= 4) {
      return new int[] {24, 14};
    }
    return players <= 8 ? new int[] {28, 16} : new int[] {32, 18};
  }

  /** When step {@code number} is due after the start of the playing time, without adding up. */
  static Duration stepAfterStart(int number) {
    long nanos = number * 1_000_000_000L / STEPS_PER_SECOND;
    return Duration.ofMillis(Math.round(nanos / 1_000_000.0));
  }
}

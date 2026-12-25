package de.friendsduel.round.pixelsnakes;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** The fixed values of pixel snakes in one place. */
final class PixelSnakesRules {

  static final int TICKS_PER_SECOND = 20;

  /** How far a snake goes in a tick: 54 units a second, which is 4.5 times its width. */
  static final double WAY_PER_TICK = 2.7;

  /** How far a snake turns in a tick at most, in radians: a whole turn takes 1.5 seconds. */
  static final double TURN_PER_TICK = 0.21;

  static final double HALF_WIDTH = 6;

  /** Every length makes the body longer by the way of so many ticks. */
  static final int TICKS_PER_LENGTH = 6;

  static final int START_LENGTH = 3;

  /** A head crashes when the middle of another snake is closer than this and in front of it. */
  static final double CRASH_DISTANCE = 9;

  /** The least cosine of the angle between the heading and what counts as in front. */
  static final double IN_FRONT = 0.4;

  /** Larger than the smallest circle a snake can go, so that nobody circles around a coin. */
  static final double COIN_DISTANCE = 14;

  /** A snake after a crash waits this many ticks, 2 seconds. */
  static final int WAIT_TICKS = 2 * TICKS_PER_SECOND;

  /** Steering that comes later than this many ticks from now is not believed. */
  static final int MOST_AHEAD = 20;

  /** Coins in the arena: so many for each player and a few more. */
  static final int COINS_PER_PLAYER = 2;

  static final int EXTRA_COINS = 4;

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

  static Instant tickAfter(Instant start, int tick) {
    return start.plusMillis(tick * 1000L / TICKS_PER_SECOND);
  }
}

package de.friendsduel.round.stackingtower;

import java.time.Duration;

/** The fixed numbers of the stacking tower, in one place; the views carry them to the devices. */
final class StackingTowerRules {

  /** The width of a team's building field in units. */
  static final int FIELD = 100;

  /** The left edge of the base brick. */
  static final int BASE_POSITION = 30;

  /** The width of the base brick and so of the first brick. */
  static final int BASE_WIDTH = 40;

  /** Units a second of a brick swinging over an empty tower. */
  static final int BASE_SPEED = 30;

  /** Units a second more for every brick in the tower. */
  static final int SPEED_PER_BRICK = 4;

  /** The highest speed in units a second. */
  static final int TOP_SPEED = 90;

  /** A brick at most this far off is perfect. */
  static final int PERFECT_TOLERANCE = 1;

  /** How long a brick swings; the device lets its player tap only this long. */
  static final int THINKING_MILLIS = 8_000;

  /** How long a tap may take to arrive. */
  static final int GRACE_MILLIS = 1_000;

  /** The pause between a brick that fell and the next one swinging. */
  static final int NEXT_BRICK_MILLIS = 700;

  static final Duration COUNTDOWN = Duration.ofSeconds(3);

  /** After the building time, taps from within it still count for this long. */
  static final Duration CLOSING = Duration.ofSeconds(1);

  static final Duration RESULT = Duration.ofSeconds(8);

  private StackingTowerRules() {}
}

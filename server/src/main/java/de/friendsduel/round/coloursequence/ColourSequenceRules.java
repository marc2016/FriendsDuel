package de.friendsduel.round.coloursequence;

import java.time.Duration;

/** The fixed times of the colour sequence, in one place. */
final class ColourSequenceRules {

  /** "Gut zusehen" before the first field of a pass lights up. */
  static final Duration WATCH = Duration.ofMillis(1_500);

  static final Duration LIT = Duration.ofMillis(500);

  /** The dark pause after every field, so two equal fields show as two. */
  static final Duration DARK = Duration.ofMillis(250);

  static final Duration REPEAT_BASE = Duration.ofSeconds(3);

  static final Duration REPEAT_PER_FIELD = Duration.ofSeconds(1);

  static final Duration BETWEEN = Duration.ofSeconds(2);

  static final Duration RESULT = Duration.ofSeconds(5);

  /** Of one player, a tap counts only this long after the last counted one. */
  static final Duration LEAST_TAP_GAP = Duration.ofMillis(100);

  private ColourSequenceRules() {}

  static Duration repeatTime(int length) {
    return REPEAT_BASE.plus(REPEAT_PER_FIELD.multipliedBy(length));
  }
}

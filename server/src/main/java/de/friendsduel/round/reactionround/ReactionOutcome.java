package de.friendsduel.round.reactionround;

/** What a press counts as in the ranking of a heat. */
public enum ReactionOutcome {
  /** A valid reaction time. */
  TIME,
  /** Pressed before the signal or implausibly fast. */
  FALSE_START,
  /** Too slow or not pressed at all. */
  NO_TIME;

  static final int FASTEST_PLAUSIBLE_MILLIS = 100;
  static final int SLOWEST_COUNTED_MILLIS = 3000;

  static ReactionOutcome of(int durationMillis) {
    if (durationMillis < FASTEST_PLAUSIBLE_MILLIS) {
      return FALSE_START;
    }
    return durationMillis <= SLOWEST_COUNTED_MILLIS ? TIME : NO_TIME;
  }
}

package de.friendsduel.round.taprace;

import java.time.Duration;
import java.time.Instant;

/**
 * How many taps a runner may still have counted: it fills with {@link TapRaceRules#TAPS_PER_SECOND}
 * taps a second from the runner's start, holds at most {@link TapRaceRules#BUCKET_SIZE} and starts
 * empty. The level is kept in thousandths of a tap, so that JSON keeps it exact.
 *
 * @param thousandths the level in thousandths of a tap
 * @param filledAt when the level was last brought up to date
 */
record Bucket(int thousandths, Instant filledAt) {

  static Bucket emptyFrom(Instant at) {
    return new Bucket(0, at);
  }

  /** What a report of {@code requested} taps at {@code at} counts, and the bucket afterwards. */
  Taken take(int requested, Instant at) {
    long millis = Math.max(0, Duration.between(filledAt, at).toMillis());
    long level =
        Math.min(
            (long) TapRaceRules.BUCKET_SIZE * 1000,
            thousandths + millis * TapRaceRules.TAPS_PER_SECOND);
    int counted = (int) Math.min(requested, level / 1000);
    Instant now = at.isAfter(filledAt) ? at : filledAt;
    return new Taken(counted, new Bucket((int) (level - counted * 1000L), now));
  }

  record Taken(int counted, Bucket bucket) {}
}

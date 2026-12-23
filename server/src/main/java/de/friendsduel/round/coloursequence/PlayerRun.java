package de.friendsduel.round.coloursequence;

import java.time.Instant;
import org.jspecify.annotations.Nullable;

/**
 * How far a player is.
 *
 * @param taps the counted taps in the current pass
 * @param done the player repeated the whole pass
 * @param outAt the length of the pass the player went out in, empty while in
 * @param lastTapAt when the last counted tap arrived
 */
record PlayerRun(
    int taps, boolean done, @Nullable Integer outAt, boolean removed, @Nullable Instant lastTapAt) {

  static final PlayerRun FRESH = new PlayerRun(0, false, null, false, null);

  boolean in() {
    return outAt == null && !removed;
  }

  PlayerRun nextPass() {
    return new PlayerRun(0, false, outAt, removed, null);
  }

  PlayerRun outIn(int length) {
    return new PlayerRun(taps, done, outAt == null ? length : outAt, removed, lastTapAt);
  }

  PlayerRun removedIn(int length) {
    return new PlayerRun(taps, done, outAt == null ? length : outAt, true, lastTapAt);
  }
}

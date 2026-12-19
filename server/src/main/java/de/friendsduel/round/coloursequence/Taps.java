package de.friendsduel.round.coloursequence;

import java.time.Instant;
import java.util.List;

/** A counted tap: the next field of the sequence counts, any other puts the player out. */
final class Taps {

  private Taps() {}

  static PlayerRun tapped(PlayerRun run, Pad pad, List<Pad> sequence, int length, Instant at) {
    if (sequence.get(run.taps()) != pad) {
      return run.outIn(length);
    }
    int taps = run.taps() + 1;
    return new PlayerRun(taps, taps == length, null, false, at);
  }
}

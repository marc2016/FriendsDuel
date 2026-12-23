package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.RejectionException;

/** The settings of one blind stopwatch entry: heats, the target and the points of each heat. */
public record BlindStopwatchSettings(int rounds, StopwatchTarget target, int points) {

  public BlindStopwatchSettings {
    if (rounds < 1 || rounds > 5) {
      throw new RejectionException("Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.");
    }
    if (target == null) {
      throw new RejectionException("Bitte wähle ein Ziel.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Durchgang müssen zwischen 1 und 100 liegen.");
    }
  }
}

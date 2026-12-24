package de.friendsduel.round.confettibomb;

import de.friendsduel.room.RejectionException;

/** The settings of a confetti bomb entry: the time, the number of modules and their points. */
public record ConfettiBombSettings(int minutes, int modules, int points) {

  public ConfettiBombSettings {
    if (minutes < 2 || minutes > 10) {
      throw new RejectionException("Die Zeit muss zwischen 2 und 10 Minuten liegen.");
    }
    if (modules < 1 || modules > 8) {
      throw new RejectionException("Die Zahl der Module muss zwischen 1 und 8 liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

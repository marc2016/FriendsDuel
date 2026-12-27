package de.friendsduel.round.cardgolf;

import de.friendsduel.room.RejectionException;

public record CardGolfSettings(int holes, int secondsPerHole, int points) {

  static final int MOST_HOLES = 9;

  public CardGolfSettings {
    if (holes < 1 || holes > MOST_HOLES) {
      throw new RejectionException("Die Zahl der Löcher muss zwischen 1 und 9 liegen.");
    }
    if (secondsPerHole < 30 || secondsPerHole > 180) {
      throw new RejectionException("Die Zeit je Loch muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Loch müssen zwischen 1 und 100 liegen.");
    }
  }
}

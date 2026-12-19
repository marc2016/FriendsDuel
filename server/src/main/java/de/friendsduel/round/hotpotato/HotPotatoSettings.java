package de.friendsduel.round.hotpotato;

import de.friendsduel.room.RejectionException;

/** The settings of a hot potato entry: the number of passes and the points per pop. */
public record HotPotatoSettings(int passes, int points) {

  public HotPotatoSettings {
    if (passes < 1 || passes > 5) {
      throw new RejectionException("Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

package de.friendsduel.round.museumnight;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one entry of the night in the museum.
 *
 * @param halfSeconds how long each team sneaks
 * @param points shared between the teams in each half, by the part of the pictures brought out
 */
public record MuseumNightSettings(int halfSeconds, int points) {

  public MuseumNightSettings {
    if (halfSeconds < 30 || halfSeconds > 180) {
      throw new RejectionException("Die Zeit je Hälfte muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

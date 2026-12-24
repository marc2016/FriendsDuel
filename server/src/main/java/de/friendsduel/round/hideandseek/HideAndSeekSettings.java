package de.friendsduel.round.hideandseek;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one hide-and-seek entry.
 *
 * @param hideSeconds how long a team has to hide
 * @param seekSeconds how long the other team seeks at most
 * @param points shared between the teams in each half, by the part of the hiders found
 */
public record HideAndSeekSettings(int hideSeconds, int seekSeconds, int points) {

  public HideAndSeekSettings {
    if (hideSeconds < 15 || hideSeconds > 60) {
      throw new RejectionException(
          "Die Zeit zum Verstecken muss zwischen 15 und 60 Sekunden liegen.");
    }
    if (seekSeconds < 30 || seekSeconds > 180) {
      throw new RejectionException("Die Zeit zum Suchen muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

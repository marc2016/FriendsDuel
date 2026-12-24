package de.friendsduel.round.sockhunt;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one sock hunt entry.
 *
 * @param seconds how long the socks fly
 * @param points shared between the teams, by what their players caught on average
 */
public record SockHuntSettings(int seconds, int points) {

  public SockHuntSettings {
    if (seconds < 30 || seconds > 180) {
      throw new RejectionException("Die Zeit muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

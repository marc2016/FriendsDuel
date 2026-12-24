package de.friendsduel.round.alienalarm;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one alien alarm entry.
 *
 * @param seconds how long a team defends the station
 * @param points shared between the teams in each half, by what is left of the station
 */
public record AlienAlarmSettings(int seconds, int points) {

  public AlienAlarmSettings {
    if (seconds < 30 || seconds > 180) {
      throw new RejectionException("Die Zeit je Hälfte muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

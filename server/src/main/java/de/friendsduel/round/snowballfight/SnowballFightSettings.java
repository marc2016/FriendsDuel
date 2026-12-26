package de.friendsduel.round.snowballfight;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one snowball fight entry.
 *
 * @param seconds how long the fight lasts
 * @param points for the team that wins, for both when it is a draw
 * @param giants whether giant snowballs hang on balloons
 */
public record SnowballFightSettings(int seconds, int points, boolean giants) {

  public SnowballFightSettings {
    if (seconds < 30 || seconds > 180) {
      throw new RejectionException("Die Zeit muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}

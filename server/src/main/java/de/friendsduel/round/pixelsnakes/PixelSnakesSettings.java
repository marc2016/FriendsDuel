package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one pixel snakes entry.
 *
 * @param seconds how long the snakes play, after the countdown
 * @param points for the team with the longer snakes on average
 * @param bonus for the team of the longest snake
 */
public record PixelSnakesSettings(int seconds, int points, int bonus) {

  public PixelSnakesSettings {
    if (seconds < 60 || seconds > 180) {
      throw new RejectionException("Die Spieldauer muss zwischen 60 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
    if (bonus < 0 || bonus > 50) {
      throw new RejectionException("Der Bonus muss zwischen 0 und 50 liegen.");
    }
  }
}

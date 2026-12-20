package de.friendsduel.round.stackingtower;

import de.friendsduel.room.RejectionException;

/**
 * The settings of a stacking tower entry: the building time in seconds, the points for the win and
 * the bonus per perfect brick (0 for none).
 */
public record StackingTowerSettings(int seconds, int points, int perfectBonus) {

  public StackingTowerSettings {
    if (seconds < 30 || seconds > 180) {
      throw new RejectionException("Die Bauzeit muss zwischen 30 und 180 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
    if (perfectBonus < 0 || perfectBonus > 20) {
      throw new RejectionException("Der Bonus muss zwischen 0 und 20 liegen.");
    }
  }
}

package de.friendsduel.round.towerdefense;

import de.friendsduel.room.RejectionException;

/**
 * The settings of a tower defense entry: playing time in seconds, the kind of field ({@code team}
 * for one field per team, {@code player} for one field per player) and the points for the win.
 */
public record TowerDefenseSettings(int seconds, String fieldMode, int points) {

  static final String TEAM_FIELDS = "team";
  static final String PLAYER_FIELDS = "player";

  public TowerDefenseSettings {
    if (seconds < 60 || seconds > 600) {
      throw new RejectionException("Die Spieldauer muss zwischen 60 und 600 Sekunden liegen.");
    }
    if (!TEAM_FIELDS.equals(fieldMode) && !PLAYER_FIELDS.equals(fieldMode)) {
      throw new RejectionException("Dieses Spielfeld gibt es nicht.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }

  boolean teamFields() {
    return TEAM_FIELDS.equals(fieldMode);
  }
}

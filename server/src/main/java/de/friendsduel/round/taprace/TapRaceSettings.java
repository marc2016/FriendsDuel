package de.friendsduel.round.taprace;

import de.friendsduel.room.RejectionException;

/**
 * The settings of a tap race entry: {@code solo} (everyone on an own lane) or {@code relay} (one
 * lane per team, run in legs), the number of heats and the points for the win.
 */
public record TapRaceSettings(String mode, int heats, int points) {

  static final String SOLO = "solo";
  static final String RELAY = "relay";

  public TapRaceSettings {
    if (!SOLO.equals(mode) && !RELAY.equals(mode)) {
      throw new RejectionException("Diesen Ablauf gibt es nicht.");
    }
    if (heats < 1 || heats > 5) {
      throw new RejectionException("Die Zahl der Läufe muss zwischen 1 und 5 liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }

  boolean relay() {
    return RELAY.equals(mode);
  }
}

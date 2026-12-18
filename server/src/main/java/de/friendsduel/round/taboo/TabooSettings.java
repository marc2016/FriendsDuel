package de.friendsduel.round.taboo;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record TabooSettings(
    int turnsPerTeam,
    int secondsPerTurn,
    int pointsPerTerm,
    TabooExplaining explaining,
    @Nullable String pack,
    @Nullable String packName) {

  public TabooSettings {
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (explaining == null) {
      throw new RejectionException("Bitte wähle, wie erklärt wird.");
    }
    requireBetween(turnsPerTeam, 1, 5, "Die Zahl der Züge je Team muss zwischen 1 und 5 liegen.");
    requireBetween(
        secondsPerTurn, 30, 180, "Die Zeit je Zug muss zwischen 30 und 180 Sekunden liegen.");
    requireBetween(pointsPerTerm, 1, 50, "Die Punkte je Begriff müssen zwischen 1 und 50 liegen.");
  }

  /** How many cards a round draws: one for every 5 seconds of every turn. */
  int deckSize() {
    return turnsPerTeam * 2 * Math.ceilDiv(secondsPerTurn, 5);
  }

  private static void requireBetween(int value, int lowest, int highest, String reason) {
    if (value < lowest || value > highest) {
      throw new RejectionException(reason);
    }
  }
}

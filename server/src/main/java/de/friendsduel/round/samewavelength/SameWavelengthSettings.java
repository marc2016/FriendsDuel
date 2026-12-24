package de.friendsduel.round.samewavelength;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record SameWavelengthSettings(
    int turnsPerTeam,
    int secondsForHint,
    int secondsToAdjust,
    @Nullable String pack,
    @Nullable String packName) {

  public SameWavelengthSettings {
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    requireBetween(
        turnsPerTeam, 1, 6, "Die Zahl der Durchgänge je Team muss zwischen 1 und 6 liegen.");
    requireBetween(
        secondsForHint,
        15,
        120,
        "Die Zeit für den Hinweis muss zwischen 15 und 120 Sekunden liegen.");
    requireBetween(
        secondsToAdjust,
        15,
        120,
        "Die Zeit zum Einstellen muss zwischen 15 und 120 Sekunden liegen.");
  }

  /** The turns of both teams together. */
  int turns() {
    return turnsPerTeam * 2;
  }

  private static void requireBetween(int value, int lowest, int highest, String reason) {
    if (value < lowest || value > highest) {
      throw new RejectionException(reason);
    }
  }
}

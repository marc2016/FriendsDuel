package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingTermRules;
import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record DrawingGuessSettings(
    int picturesPerTeam,
    @Nullable String pack,
    @Nullable String packName,
    @Nullable String difficulty,
    int secondsToDraw,
    int ownTeamSeconds,
    int points) {

  public DrawingGuessSettings {
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    requireBetween(
        picturesPerTeam, 1, 5, "Die Zahl der Bilder je Team muss zwischen 1 und 5 liegen.");
    if (difficulty != null && !DrawingTermRules.DIFFICULTIES.contains(difficulty)) {
      throw new RejectionException("Diese Schwierigkeit gibt es nicht.");
    }
    requireBetween(
        secondsToDraw, 30, 180, "Die Zeit zum Zeichnen muss zwischen 30 und 180 Sekunden liegen.");
    if (ownTeamSeconds < 0 || ownTeamSeconds > secondsToDraw - 10) {
      throw new RejectionException(
          "Die Zeit nur fürs eigene Team muss mindestens 10 Sekunden kürzer sein als die Zeit"
              + " zum Zeichnen.");
    }
    requireBetween(points, 1, 100, "Die Punkte je Bild müssen zwischen 1 und 100 liegen.");
  }

  private static void requireBetween(int value, int lowest, int highest, String reason) {
    if (value < lowest || value > highest) {
      throw new RejectionException(reason);
    }
  }
}

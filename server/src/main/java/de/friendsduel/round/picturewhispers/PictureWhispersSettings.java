package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record PictureWhispersSettings(
    @Nullable String pack,
    @Nullable String packName,
    int secondsToDraw,
    int secondsToDescribe,
    int pointsPerVote) {

  public PictureWhispersSettings {
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    requireBetween(
        secondsToDraw, 30, 120, "Die Zeit zum Zeichnen muss zwischen 30 und 120 Sekunden liegen.");
    requireBetween(
        secondsToDescribe,
        15,
        90,
        "Die Zeit zum Beschreiben muss zwischen 15 und 90 Sekunden liegen.");
    requireBetween(pointsPerVote, 1, 10, "Die Punkte je Stimme müssen zwischen 1 und 10 liegen.");
  }

  private static void requireBetween(int value, int lowest, int highest, String reason) {
    if (value < lowest || value > highest) {
      throw new RejectionException(reason);
    }
  }
}

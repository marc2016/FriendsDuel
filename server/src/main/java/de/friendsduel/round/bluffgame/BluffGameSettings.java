package de.friendsduel.round.bluffgame;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record BluffGameSettings(
    int questions,
    @Nullable String pack,
    @Nullable String packName,
    int secondsToBluff,
    int secondsToVote,
    int pointsForTruth,
    int pointsPerFooled) {

  public BluffGameSettings {
    if (questions < 1 || questions > 10) {
      throw new RejectionException("Die Zahl der Fragen muss zwischen 1 und 10 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToBluff < 20 || secondsToBluff > 180) {
      throw new RejectionException(
          "Die Zeit zum Bluffen muss zwischen 20 und 180 Sekunden liegen.");
    }
    if (secondsToVote < 10 || secondsToVote > 90) {
      throw new RejectionException(
          "Die Zeit zum Abstimmen muss zwischen 10 und 90 Sekunden liegen.");
    }
    if (pointsForTruth < 1 || pointsForTruth > 100) {
      throw new RejectionException("Die Punkte für die Wahrheit müssen zwischen 1 und 100 liegen.");
    }
    if (pointsPerFooled < 1 || pointsPerFooled > 100) {
      throw new RejectionException(
          "Die Punkte je hereingelegtem Spieler müssen zwischen 1 und 100 liegen.");
    }
  }
}

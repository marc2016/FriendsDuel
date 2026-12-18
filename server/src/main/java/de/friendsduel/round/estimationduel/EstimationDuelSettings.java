package de.friendsduel.round.estimationduel;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record EstimationDuelSettings(
    int questions,
    @Nullable String pack,
    @Nullable String packName,
    int secondsToEstimate,
    int points,
    int bullseyeBonus) {

  public EstimationDuelSettings {
    if (questions < 1 || questions > 10) {
      throw new RejectionException("Die Zahl der Fragen muss zwischen 1 und 10 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToEstimate < 10 || secondsToEstimate > 120) {
      throw new RejectionException(
          "Die Zeit zum Schätzen muss zwischen 10 und 120 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Frage müssen zwischen 1 und 100 liegen.");
    }
    if (bullseyeBonus < 0 || bullseyeBonus > 100) {
      throw new RejectionException(
          "Der Bonus für einen Volltreffer muss zwischen 0 und 100 liegen.");
    }
  }
}

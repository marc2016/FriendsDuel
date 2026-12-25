package de.friendsduel.round.mappin;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record MapPinSettings(
    int places,
    @Nullable String pack,
    @Nullable String packName,
    int secondsToPin,
    int points,
    int bullseyeBonus,
    boolean showStates) {

  public MapPinSettings {
    if (places < 1 || places > 10) {
      throw new RejectionException("Die Zahl der Orte muss zwischen 1 und 10 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToPin < 10 || secondsToPin > 120) {
      throw new RejectionException("Die Zeit je Ort muss zwischen 10 und 120 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Ort müssen zwischen 1 und 100 liegen.");
    }
    if (bullseyeBonus < 0 || bullseyeBonus > 100) {
      throw new RejectionException(
          "Der Bonus für einen Volltreffer muss zwischen 0 und 100 liegen.");
    }
  }
}

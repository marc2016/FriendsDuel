package de.friendsduel.round.wordround;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record WordRoundSettings(
    int turns,
    int categories,
    @Nullable String pack,
    @Nullable String packName,
    int secondsToWrite,
    int secondsToCheck) {

  public WordRoundSettings {
    if (turns < 1 || turns > 5) {
      throw new RejectionException("Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.");
    }
    if (categories < 3 || categories > 6) {
      throw new RejectionException("Die Zahl der Kategorien muss zwischen 3 und 6 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToWrite < 30 || secondsToWrite > 300) {
      throw new RejectionException(
          "Die Zeit zum Schreiben muss zwischen 30 und 300 Sekunden liegen.");
    }
    if (secondsToCheck < 15 || secondsToCheck > 120) {
      throw new RejectionException("Die Zeit zum Prüfen muss zwischen 15 und 120 Sekunden liegen.");
    }
  }
}

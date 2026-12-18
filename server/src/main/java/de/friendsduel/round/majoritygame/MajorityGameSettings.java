package de.friendsduel.round.majoritygame;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record MajorityGameSettings(
    int questions,
    @Nullable String pack,
    @Nullable String packName,
    int secondsToAnswer,
    int points) {

  public MajorityGameSettings {
    if (questions < 1 || questions > 10) {
      throw new RejectionException("Die Zahl der Fragen muss zwischen 1 und 10 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToAnswer < 10 || secondsToAnswer > 120) {
      throw new RejectionException(
          "Die Zeit zum Antworten muss zwischen 10 und 120 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Frage müssen zwischen 1 und 100 liegen.");
    }
  }
}

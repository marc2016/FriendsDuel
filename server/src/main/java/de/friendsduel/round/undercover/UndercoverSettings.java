package de.friendsduel.round.undercover;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record UndercoverSettings(
    int pairs,
    @Nullable String pack,
    @Nullable String packName,
    int clueRounds,
    int secondsPerClue,
    int secondsToVote,
    int points) {

  public UndercoverSettings {
    if (pairs < 1 || pairs > 5) {
      throw new RejectionException("Die Zahl der Wortpaare muss zwischen 1 und 5 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (clueRounds < 1 || clueRounds > 3) {
      throw new RejectionException("Die Zahl der Hinweisrunden muss zwischen 1 und 3 liegen.");
    }
    if (secondsPerClue < 10 || secondsPerClue > 90) {
      throw new RejectionException("Die Zeit je Hinweis muss zwischen 10 und 90 Sekunden liegen.");
    }
    if (secondsToVote < 15 || secondsToVote > 120) {
      throw new RejectionException(
          "Die Zeit zum Abstimmen muss zwischen 15 und 120 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Wortpaar müssen zwischen 1 und 100 liegen.");
    }
  }
}

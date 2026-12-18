package de.friendsduel.round.whoami;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record WhoAmISettings(
    @Nullable String pack,
    @Nullable String packName,
    int questionsPerPlayer,
    int secondsPerTurn,
    int secondsToVote,
    int maxMinutes,
    int basePoints,
    int pointsPerSpareQuestion) {

  public WhoAmISettings {
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    requireBetween(
        questionsPerPlayer, 2, 15, "Die Zahl der Fragen je Spieler muss zwischen 2 und 15 liegen.");
    requireBetween(
        secondsPerTurn, 20, 180, "Die Zeit je Zug muss zwischen 20 und 180 Sekunden liegen.");
    requireBetween(
        secondsToVote, 10, 60, "Die Zeit je Abstimmung muss zwischen 10 und 60 Sekunden liegen.");
    requireBetween(maxMinutes, 5, 60, "Die Höchstdauer muss zwischen 5 und 60 Minuten liegen.");
    requireBetween(basePoints, 0, 50, "Die Grundpunkte müssen zwischen 0 und 50 liegen.");
    requireBetween(
        pointsPerSpareQuestion,
        0,
        20,
        "Die Punkte je übriger Frage müssen zwischen 0 und 20 liegen.");
    if (basePoints == 0 && pointsPerSpareQuestion == 0) {
      throw new RejectionException("Ein richtiger Tipp muss Punkte bringen.");
    }
  }

  private static void requireBetween(int value, int lowest, int highest, String reason) {
    if (value < lowest || value > highest) {
      throw new RejectionException(reason);
    }
  }
}

package de.friendsduel.round.surveyboard;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record SurveyBoardSettings(
    int questions,
    @Nullable String category,
    @Nullable String categoryName,
    @Nullable Integer boardSize,
    int buzzSeconds,
    int faceoffAnswerSeconds,
    int turnSeconds,
    int stealSeconds,
    boolean stealEnabled) {

  public SurveyBoardSettings {
    if (questions < 1 || questions > 10) {
      throw new RejectionException("Die Zahl der Fragen muss zwischen 1 und 10 liegen.");
    }
    if (category == null && categoryName != null) {
      throw new RejectionException("Diese Kategorie gibt es nicht.");
    }
    if (boardSize != null && (boardSize < 3 || boardSize > 8)) {
      throw new RejectionException(
          "Die Zahl der Antworten auf dem Brett muss zwischen 3 und 8 liegen.");
    }
    checkTimeLimit(buzzSeconds, "fürs Buzzern");
    checkTimeLimit(faceoffAnswerSeconds, "für die Antwort im Duell");
    checkTimeLimit(turnSeconds, "für einen Zug im Teamspiel");
    checkTimeLimit(stealSeconds, "fürs Klauen");
  }

  private static void checkTimeLimit(int seconds, String purpose) {
    if (seconds < 5 || seconds > 300) {
      throw new RejectionException(
          "Das Zeitlimit %s muss zwischen 5 und 300 Sekunden liegen.".formatted(purpose));
    }
  }
}

package de.friendsduel.round.quizcake;

import de.friendsduel.quizcake.QuizQuestionRules;
import de.friendsduel.room.RejectionException;
import java.util.HashSet;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * @param playersChoose whether the players vote for the topics before the first question; otherwise
 *     the room admin's topics are played
 * @param topics the ids of the topics that are played or stand for the vote; for a vote none means
 *     all of them
 * @param difficulty the wished difficulty, or null for a mix
 * @param points what the team at turn gets for a right answer
 */
public record QuizCakeSettings(
    int questions,
    boolean playersChoose,
    List<String> topics,
    @Nullable String difficulty,
    int secondsToAnswer,
    int points) {

  static final int FEWEST_PIECES = 3;
  static final int MOST_PIECES = 6;

  public QuizCakeSettings {
    if (questions < 4 || questions > 20 || questions % 2 != 0) {
      throw new RejectionException(
          "Die Zahl der Fragen muss gerade sein und zwischen 4 und 20 liegen.");
    }
    topics = List.copyOf(topics);
    if (new HashSet<>(topics).size() != topics.size()) {
      throw new RejectionException("Ein Thema ist doppelt gewählt.");
    }
    if (!playersChoose && (topics.size() < FEWEST_PIECES || topics.size() > MOST_PIECES)) {
      throw new RejectionException("Bitte wähle 3 bis 6 Themen für die Torte.");
    }
    if (playersChoose && !topics.isEmpty() && topics.size() < FEWEST_PIECES) {
      throw new RejectionException("Bitte gib mindestens 3 Themen zur Wahl.");
    }
    if (difficulty != null && !QuizQuestionRules.DIFFICULTIES.contains(difficulty)) {
      throw new RejectionException("Diese Schwierigkeit gibt es nicht.");
    }
    if (secondsToAnswer < 10 || secondsToAnswer > 90) {
      throw new RejectionException(
          "Die Zeit zum Antworten muss zwischen 10 und 90 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Frage müssen zwischen 1 und 100 liegen.");
    }
  }

  /** What the other team gets for a right answer: half, rounded up. */
  int pointsOfTheOthers() {
    return (points + 1) / 2;
  }

  int pointsForAFullCake() {
    return 2 * points;
  }
}

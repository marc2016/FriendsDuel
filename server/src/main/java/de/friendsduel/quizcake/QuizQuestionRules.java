package de.friendsduel.quizcake;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

public final class QuizQuestionRules {

  public static final List<String> DIFFICULTIES = List.of("leicht", "mittel", "schwer");

  static final int LONGEST_QUESTION = 140;

  /** Four answers of this length still fit on a phone without scrolling. */
  static final int LONGEST_ANSWER = 45;

  static final int WRONG_ANSWERS = 3;

  private QuizQuestionRules() {}

  /** The broken rules of a question; the topic is checked by the catalog's foreign key. */
  public static List<String> violationsOf(QuizQuestion question) {
    List<String> violations = new ArrayList<>();
    checkText("Die Frage", question.question(), LONGEST_QUESTION, violations);
    checkText("Die richtige Antwort", question.answer(), LONGEST_ANSWER, violations);
    question
        .wrong()
        .forEach(wrong -> checkText("Eine falsche Antwort", wrong, LONGEST_ANSWER, violations));
    if (question.wrong().size() != WRONG_ANSWERS) {
      violations.add(
          "Die Frage hat %d falsche Antworten, nötig sind %d."
              .formatted(question.wrong().size(), WRONG_ANSWERS));
    }
    long different =
        Stream.concat(Stream.of(question.answer()), question.wrong().stream())
            .map(answer -> answer.strip().toLowerCase(Locale.GERMAN))
            .distinct()
            .count();
    if (different <= question.wrong().size()) {
      violations.add("Zwei Antworten sind gleich.");
    }
    if (!DIFFICULTIES.contains(question.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(question.difficulty()));
    }
    return violations;
  }

  private static void checkText(String name, String text, int longest, List<String> violations) {
    if (text.isBlank()) {
      violations.add(name + " fehlt.");
    } else if (text.length() > longest) {
      violations.add("%s hat mehr als %d Zeichen.".formatted(name, longest));
    }
  }
}

package de.friendsduel.catalog;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public final class QuestionRules {

  private static final int MIN_ANSWERS = 5;
  private static final int MAX_ANSWERS = 8;
  private static final int MIN_POINT_SUM = 70;
  private static final int MAX_POINT_SUM = 100;
  private static final int MIN_SYNONYMS = 2;
  private static final int MAX_SYNONYMS = 6;

  private QuestionRules() {}

  public static List<String> violationsOf(CatalogQuestion question) {
    List<String> violations = new ArrayList<>();
    if (question.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (question.question().isBlank()) {
      violations.add("Der Fragetext fehlt.");
    }
    List<CatalogAnswer> answers = question.answers();
    if (answers.size() < MIN_ANSWERS || answers.size() > MAX_ANSWERS) {
      violations.add(
          "Die Frage hat %d Antworten, erlaubt sind %d bis %d."
              .formatted(answers.size(), MIN_ANSWERS, MAX_ANSWERS));
    }
    for (int index = 0; index < answers.size(); index++) {
      violations.addAll(violationsOf(answers.get(index), index + 1));
    }
    Set<String> answerIds = new HashSet<>();
    for (CatalogAnswer answer : answers) {
      if (!answer.id().isBlank() && !answerIds.add(answer.id())) {
        violations.add("Die Antwortkennung „%s“ kommt doppelt vor.".formatted(answer.id()));
      }
    }
    for (int index = 1; index < answers.size(); index++) {
      if (answers.get(index).points() > answers.get(index - 1).points()) {
        violations.add("Antwort %d hat mehr Punkte als die Antwort davor.".formatted(index + 1));
      }
    }
    int pointSum = answers.stream().mapToInt(CatalogAnswer::points).sum();
    if (pointSum < MIN_POINT_SUM || pointSum > MAX_POINT_SUM) {
      violations.add(
          "Die Punktesumme %d liegt nicht zwischen %d und %d."
              .formatted(pointSum, MIN_POINT_SUM, MAX_POINT_SUM));
    }
    return violations;
  }

  private static List<String> violationsOf(CatalogAnswer answer, int position) {
    List<String> violations = new ArrayList<>();
    if (answer.id().isBlank()) {
      violations.add("Antwort %d hat keine Antwortkennung.".formatted(position));
    }
    if (answer.text().isBlank()) {
      violations.add("Antwort %d hat keinen Antworttext.".formatted(position));
    }
    if (answer.points() <= 0) {
      violations.add(
          "Antwort %d hat %d Punkte, erlaubt ist eine positive ganze Zahl."
              .formatted(position, answer.points()));
    }
    int synonyms = answer.synonyms().size();
    if (synonyms < MIN_SYNONYMS || synonyms > MAX_SYNONYMS) {
      violations.add(
          "Antwort %d braucht %d bis %d Synonyme und hat %d."
              .formatted(position, MIN_SYNONYMS, MAX_SYNONYMS, synonyms));
    }
    if (answer.synonyms().stream().anyMatch(String::isBlank)) {
      violations.add("Antwort %d hat ein leeres Synonym.".formatted(position));
    }
    return violations;
  }
}

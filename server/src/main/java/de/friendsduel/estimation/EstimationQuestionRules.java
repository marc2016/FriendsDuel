package de.friendsduel.estimation;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public final class EstimationQuestionRules {

  public static final long MAX_NUMBER = 999_999_999_999L;
  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");

  private EstimationQuestionRules() {}

  /** The broken rules of a question; the pack is checked by the catalog's foreign key. */
  public static List<String> violationsOf(EstimationQuestion question) {
    List<String> violations = new ArrayList<>();
    if (question.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (question.question().isBlank()) {
      violations.add("Der Fragetext fehlt.");
    }
    if (question.unit().isBlank()) {
      violations.add("Die Einheit fehlt.");
    }
    if (question.source().isBlank()) {
      violations.add("Die Quelle fehlt.");
    }
    if (question.asOf().isBlank()) {
      violations.add("Der Stand fehlt.");
    }
    violations.addAll(violationsOfAnswer(BigDecimal.valueOf(question.answer())));
    if (!DIFFICULTIES.contains(question.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(question.difficulty()));
    }
    return violations;
  }

  /** The broken rules of a right number as it is stored, before it is read as a whole number. */
  public static List<String> violationsOfAnswer(BigDecimal answer) {
    if (answer.signum() != 0 && answer.stripTrailingZeros().scale() > 0) {
      return List.of(
          "Die richtige Zahl %s ist keine ganze Zahl.".formatted(answer.toPlainString()));
    }
    if (answer.signum() < 0 || answer.compareTo(BigDecimal.valueOf(MAX_NUMBER)) > 0) {
      return List.of(
          "Die richtige Zahl %s liegt nicht zwischen 0 und %d."
              .formatted(answer.toPlainString(), MAX_NUMBER));
    }
    return List.of();
  }
}

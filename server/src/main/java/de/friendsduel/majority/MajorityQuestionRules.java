package de.friendsduel.majority;

import de.friendsduel.round.majoritygame.MajorityAnswerText;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

public final class MajorityQuestionRules {

  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int MIN_ANSWERS = 5;
  private static final int MAX_ANSWERS = 10;
  private static final int MAX_VARIANTS = 8;
  private static final int MIN_SHARE = 1;
  private static final int MAX_SHARE = 100;
  private static final int MAX_SHARE_SUM = 100;

  private MajorityQuestionRules() {}

  public static List<String> violationsOf(MajorityQuestion question) {
    List<String> violations = new ArrayList<>();
    if (question.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (question.question().isBlank()) {
      violations.add("Der Fragetext fehlt.");
    }
    if (!DIFFICULTIES.contains(question.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(question.difficulty()));
    }
    List<LikelyAnswer> answers = question.likelyAnswers();
    if (answers.size() < MIN_ANSWERS || answers.size() > MAX_ANSWERS) {
      violations.add(
          "Die Frage hat %d wahrscheinliche Antworten, erlaubt sind %d bis %d."
              .formatted(answers.size(), MIN_ANSWERS, MAX_ANSWERS));
    }
    for (int index = 0; index < answers.size(); index++) {
      violations.addAll(violationsOf(answers.get(index), index + 1));
    }
    for (int index = 1; index < answers.size(); index++) {
      if (answers.get(index).share() > answers.get(index - 1).share()) {
        violations.add(
            "Antwort %d hat einen größeren Anteil als die Antwort davor.".formatted(index + 1));
      }
    }
    int shareSum = answers.stream().mapToInt(LikelyAnswer::share).sum();
    if (shareSum > MAX_SHARE_SUM) {
      violations.add(
          "Die Anteile ergeben zusammen %d, erlaubt sind höchstens %d."
              .formatted(shareSum, MAX_SHARE_SUM));
    }
    violations.addAll(duplicateFormsOf(answers));
    return violations;
  }

  private static List<String> violationsOf(LikelyAnswer answer, int position) {
    List<String> violations = new ArrayList<>();
    if (answer.text().isBlank()) {
      violations.add("Antwort %d hat keinen Text.".formatted(position));
    }
    if (answer.share() < MIN_SHARE || answer.share() > MAX_SHARE) {
      violations.add(
          "Antwort %d hat den Anteil %d, erlaubt sind %d bis %d."
              .formatted(position, answer.share(), MIN_SHARE, MAX_SHARE));
    }
    int variants = answer.variants().size();
    if (variants > MAX_VARIANTS) {
      violations.add(
          "Antwort %d hat %d Formen, erlaubt sind höchstens %d."
              .formatted(position, variants, MAX_VARIANTS));
    }
    if (answer.variants().stream().anyMatch(String::isBlank)) {
      violations.add("Antwort %d hat eine leere Form.".formatted(position));
    }
    return violations;
  }

  private static List<String> duplicateFormsOf(List<LikelyAnswer> answers) {
    List<String> violations = new ArrayList<>();
    Map<String, Integer> positionByForm = new HashMap<>();
    for (int index = 0; index < answers.size(); index++) {
      LikelyAnswer answer = answers.get(index);
      for (String form :
          Stream.concat(Stream.of(answer.text()), answer.variants().stream()).toList()) {
        Integer earlier =
            positionByForm.putIfAbsent(MajorityAnswerText.normalized(form), index + 1);
        if (earlier != null) {
          violations.add(
              "„%s“ bei Antwort %d kommt schon bei Antwort %d vor."
                  .formatted(form, index + 1, earlier));
        }
      }
    }
    return violations;
  }
}

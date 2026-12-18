package de.friendsduel.bluff;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

public final class BluffQuestionRules {

  public static final int MAX_LENGTH = 40;
  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");

  private BluffQuestionRules() {}

  /** The broken rules of a question; the pack is checked by the catalog's foreign key. */
  public static List<String> violationsOf(BluffQuestion question) {
    List<String> violations = new ArrayList<>();
    if (question.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (question.question().isBlank()) {
      violations.add("Der Fragetext fehlt.");
    }
    if (question.answer().isBlank()) {
      violations.add("Die richtige Antwort fehlt.");
    }
    if (question.source().isBlank()) {
      violations.add("Die Quelle fehlt.");
    }
    if (!DIFFICULTIES.contains(question.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(question.difficulty()));
    }
    if (question.variants().size() > 8) {
      violations.add("Höchstens 8 gleichwertige Formen sind erlaubt.");
    }
    if (question.decoys().size() < 4 || question.decoys().size() > 8) {
      violations.add("Eine Frage braucht 4 bis 8 Köder.");
    }
    if (Stream.concat(question.variants().stream(), question.decoys().stream())
        .anyMatch(String::isBlank)) {
      violations.add("Formen und Köder dürfen nicht leer sein.");
    }
    Stream.concat(
            Stream.of(question.answer()),
            Stream.concat(question.variants().stream(), question.decoys().stream()))
        .filter(text -> text.length() > MAX_LENGTH)
        .forEach(text -> violations.add("„%s“ ist länger als 40 Zeichen.".formatted(text)));
    List<String> rightOnes =
        Stream.concat(Stream.of(question.answer()), question.variants().stream()).toList();
    for (int index = 0; index < question.decoys().size(); index++) {
      String decoy = question.decoys().get(index);
      if (BluffMatcher.nearlyEqualToAny(decoy, rightOnes)) {
        violations.add("Der Köder „%s“ ist fast gleich der Lösung.".formatted(decoy));
      }
      if (BluffMatcher.nearlyEqualToAny(decoy, question.decoys().subList(0, index))) {
        violations.add("Der Köder „%s“ ist fast gleich einem anderen Köder.".formatted(decoy));
      }
    }
    return violations;
  }
}

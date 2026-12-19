package de.friendsduel.drawing;

import de.friendsduel.round.drawingguess.GuessWords;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public final class DrawingTermRules {

  public static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int MAX_TERM_LENGTH = 40;

  private DrawingTermRules() {}

  public static List<String> violationsOf(DrawingTerm term) {
    List<String> violations = new ArrayList<>();
    if (term.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (term.term().isBlank()) {
      violations.add("Der Begriff fehlt.");
    }
    if (term.term().length() > MAX_TERM_LENGTH) {
      violations.add("Der Begriff ist länger als %d Zeichen.".formatted(MAX_TERM_LENGTH));
    }
    if (term.accepted().stream().anyMatch(String::isBlank)) {
      violations.add("Eine Variante ist leer.");
    }
    if (term.nearMisses().stream().anyMatch(String::isBlank)) {
      violations.add("Ein „knapp daneben“-Tipp ist leer.");
    }
    Set<String> correct =
        Stream.concat(Stream.of(term.term()), term.accepted().stream())
            .map(GuessWords::together)
            .collect(Collectors.toSet());
    for (String nearMiss : term.nearMisses()) {
      if (correct.contains(GuessWords.together(nearMiss))) {
        violations.add(
            "Der „knapp daneben“-Tipp „%s“ gleicht dem Begriff oder einer Variante."
                .formatted(nearMiss));
      }
    }
    if (!DIFFICULTIES.contains(term.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(term.difficulty()));
    }
    return violations;
  }
}

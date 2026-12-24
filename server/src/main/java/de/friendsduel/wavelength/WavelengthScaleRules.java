package de.friendsduel.wavelength;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

/** The rules a scale must keep to before a round may draw it. */
public final class WavelengthScaleRules {

  public static final int HINTS = 5;
  private static final int LONGEST_END = 28;

  private WavelengthScaleRules() {}

  public static List<String> violationsOf(WavelengthScale scale) {
    List<String> violations = new ArrayList<>();
    if (scale.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    for (String end : List.of(scale.left(), scale.right())) {
      if (HintRules.words(end).isEmpty()) {
        violations.add("Ein Ende der Skala fehlt.");
      }
      if (end.length() > LONGEST_END) {
        violations.add("„%s“ ist länger als %d Zeichen.".formatted(end, LONGEST_END));
      }
    }
    if (HintRules.words(scale.left()).equals(HintRules.words(scale.right()))) {
      violations.add("Beide Enden der Skala sind gleich.");
    }
    if (scale.hints().size() != HINTS || new HashSet<>(scale.hints()).size() != HINTS) {
      violations.add("Eine Skala braucht genau %d verschiedene Hinweise.".formatted(HINTS));
    }
    for (String hint : scale.hints()) {
      HintRules.problemWith(hint, scale.left(), scale.right())
          .ifPresent(problem -> violations.add("„%s“: %s".formatted(hint, problem)));
    }
    return violations;
  }
}

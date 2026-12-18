package de.friendsduel.drawing;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class DrawingTermRulesTest {

  private static DrawingTerm term(
      String term, List<String> accepted, List<String> nearMisses, String difficulty) {
    return new DrawingTerm("draw-ti-0001", "tiere", term, difficulty, accepted, nearMisses);
  }

  @Test
  void aTermWithoutVariantsOrNearMissesIsValid() {
    assertThat(DrawingTermRules.violationsOf(term("Kreisel", List.of(), List.of(), "schwer")))
        .isEmpty();
  }

  @Test
  void namesEveryBrokenRule() {
    assertThat(DrawingTermRules.violationsOf(term("", List.of(), List.of(), "leicht")))
        .containsExactly("Der Begriff fehlt.");
    assertThat(DrawingTermRules.violationsOf(term("a".repeat(41), List.of(), List.of(), "leicht")))
        .containsExactly("Der Begriff ist länger als 40 Zeichen.");
    assertThat(DrawingTermRules.violationsOf(term("Hund", List.of(" "), List.of(), "leicht")))
        .containsExactly("Eine Variante ist leer.");
    assertThat(DrawingTermRules.violationsOf(term("Hund", List.of(), List.of("hund"), "leicht")))
        .containsExactly(
            "Der „knapp daneben“-Tipp „hund“ gleicht dem Begriff oder einer Variante.");
    assertThat(DrawingTermRules.violationsOf(term("Hund", List.of(), List.of(), "extrem")))
        .containsExactly(
            "Die Schwierigkeit „extrem“ gibt es nicht, erlaubt sind leicht, mittel und schwer.");
  }
}

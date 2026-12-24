package de.friendsduel.wavelength;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class HintRulesTest {

  @ParameterizedTest
  @ValueSource(strings = {"Socken in Sandalen", "Drei Wünsche frei", "Hände", "東京"})
  void anOrdinaryHintMayBeGiven(String hint) {
    assertThat(HintRules.problemWith(hint, "peinlich", "cool")).isEmpty();
  }

  @ParameterizedTest
  @CsvSource({
    "peinlich,peinlich",
    "total PEINLICH!,peinlich",
    "oberpeinlich,peinlich",
    "peinlicher Tanz,peinlich",
    "Coole Brille,cool"
  })
  void theWordsAtTheEndsAreForbiddenAlsoAsPartsOfWords(String hint, String end) {
    assertThat(HintRules.problemWith(hint, "peinlich", "cool"))
        .contains("Dein Hinweis enthält „%s“.".formatted(end));
  }

  @Test
  void anEndOfSeveralWordsIsForbiddenOnlyAsAWhole() {
    assertThat(HintRules.problemWith("ein guter Freund", "guter Hundename", "Tee")).isEmpty();
    assertThat(HintRules.problemWith("Ein guter Hundename!", "guter Hundename", "Tee")).isPresent();
  }

  @ParameterizedTest
  @ValueSource(strings = {"70", "7 Zwerge", "siebzig", "viel Prozent", "zwanzig acht"})
  void numbersAreForbidden(String hint) {
    assertThat(HintRules.problemWith(hint, "peinlich", "cool"))
        .contains("Zahlen sind im Hinweis nicht erlaubt.");
  }

  @Test
  void anEmptyAndATooLongHintAreRejected() {
    assertThat(HintRules.problemWith(" ", "a", "b")).contains("Bitte gib einen Hinweis ein.");
    assertThat(HintRules.problemWith("?!", "a", "b"))
        .contains("Dein Hinweis braucht mindestens ein Wort.");
    assertThat(HintRules.problemWith("x".repeat(61), "a", "b"))
        .contains("Der Hinweis ist zu lang.");
  }
}

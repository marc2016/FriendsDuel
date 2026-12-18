package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class MajorityAnswerTextTest {

  @Test
  void upperCaseAndUmlautsBecomeLowerCaseWithUmlautsSpelledOut() {
    assertThat(MajorityAnswerText.normalized("ZÄHNE Größe")).isEqualTo("zaehnegroesse");
  }

  @Test
  void accentsAndEverythingButLettersAndDigitsAreLeftOut() {
    assertThat(MajorityAnswerText.normalized("  Café-Crème,  zu 2!  ")).isEqualTo("cafecremezu2");
  }

  @ParameterizedTest
  @CsvSource({
    "der Hund, hund",
    "Die Milch, milch",
    "das Auto, auto",
    "ein Ei, ei",
    "eine Banane, banane",
    "die die Ärzte, dieaerzte",
    "die, die",
    "dieselben, dieselben"
  })
  void oneLeadingArticleIsLeftOut(String typed, String normalized) {
    assertThat(MajorityAnswerText.normalized(typed)).isEqualTo(normalized);
  }
}

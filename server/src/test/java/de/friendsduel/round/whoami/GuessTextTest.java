package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class GuessTextTest {

  @Test
  void upperCaseAndUmlautsBecomeLowerCaseWithUmlautsSpelledOut() {
    assertThat(GuessText.normalized("KÄTHE Größe")).isEqualTo("kaethegroesse");
  }

  @Test
  void accentsAndEverythingButLettersAndDigitsAreLeftOut() {
    assertThat(GuessText.normalized("  Beyoncé-Knowles, R2-D2!  ")).isEqualTo("beyonceknowlesr2d2");
  }

  @ParameterizedTest
  @CsvSource({
    "der Pumuckl, pumuckl",
    "Die Maus, maus",
    "das Sams, sams",
    "ein Elefant, elefant",
    "eine Giraffe, giraffe",
    "die die Ärzte, dieaerzte",
    "die, die",
    "Dieter Bohlen, dieterbohlen"
  })
  void oneLeadingArticleIsLeftOut(String typed, String normalized) {
    assertThat(GuessText.normalized(typed)).isEqualTo(normalized);
  }
}

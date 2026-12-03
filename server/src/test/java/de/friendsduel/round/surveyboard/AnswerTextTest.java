package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class AnswerTextTest {

  @Test
  void upperCaseAndUmlautsBecomeLowerCaseWithUmlautsSpelledOut() {
    assertThat(AnswerText.of("ZÄHNE Größe").words()).isEqualTo("zaehne groesse");
  }

  @Test
  void accentsAreRemovedAndEverythingButLettersAndDigitsBecomesASingleSpace() {
    assertThat(AnswerText.of("  Café-Crème,  zu 2!  ").words()).isEqualTo("cafe creme zu 2");
  }

  @ParameterizedTest
  @CsvSource({
    "die Schlummertaste, schlummertaste",
    "Der Wecker, wecker",
    "das Klo, klo",
    "ein Kaffee, kaffee",
    "eine Dusche, dusche",
    "die die Dusche, die dusche",
    "die, die",
    "dieselben, dieselben"
  })
  void oneLeadingArticleIsLeftOut(String typed, String words) {
    assertThat(AnswerText.of(typed).words()).isEqualTo(words);
  }

  @Test
  void writtenTogetherIsTheTextWithoutAnySpaces() {
    assertThat(AnswerText.of("Zähne-Putzen!").together()).isEqualTo("zaehneputzen");
  }
}

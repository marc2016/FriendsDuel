package de.friendsduel.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class WordPairRulesTest {

  private static WordPair pair(String civilian, String undercover, String difficulty) {
    return new WordPair("uc-et-0001", "essen-trinken", civilian, undercover, difficulty);
  }

  @Test
  void kaffeeAndTeeIsValid() {
    assertThat(WordPairRules.violationsOf(pair("Kaffee", "Tee", "leicht"))).isEmpty();
  }

  @Test
  void anEmptyWordAWordOf41CharactersEqualWordsOrAnUnknownDifficultyAreInvalid() {
    assertThat(WordPairRules.violationsOf(pair("Kaffee", "", "leicht")))
        .contains("Das Wort des Spions fehlt.");
    assertThat(WordPairRules.violationsOf(pair("x".repeat(41), "Tee", "leicht")))
        .contains("Das Wort der Mehrheit hat mehr als 40 Zeichen.");
    assertThat(WordPairRules.violationsOf(pair("Tee", "TEE", "leicht")))
        .contains("Die beiden Wörter sind gleich.");
    assertThat(WordPairRules.violationsOf(pair("Kaffee", "Tee", "extrem")))
        .contains(
            "Die Schwierigkeit „extrem“ gibt es nicht, erlaubt sind leicht, mittel und schwer.");
  }

  @Test
  void aMissingIdAMissingMajorityWordAndASpyWordOf41CharactersAreInvalid() {
    assertThat(
            WordPairRules.violationsOf(
                new WordPair(" ", "essen-trinken", "Kaffee", "Tee", "leicht")))
        .containsExactly("Die Kennung fehlt.");
    assertThat(WordPairRules.violationsOf(pair(" ", "Tee", "mittel")))
        .containsExactly("Das Wort der Mehrheit fehlt.");
    assertThat(WordPairRules.violationsOf(pair("Kaffee", "x".repeat(41), "schwer")))
        .containsExactly("Das Wort des Spions hat mehr als 40 Zeichen.");
  }

  @Test
  void twoMissingWordsAreNotAlsoCountedAsEqual() {
    assertThat(WordPairRules.violationsOf(pair("", "", "leicht")))
        .containsExactly("Das Wort der Mehrheit fehlt.", "Das Wort des Spions fehlt.");
  }
}

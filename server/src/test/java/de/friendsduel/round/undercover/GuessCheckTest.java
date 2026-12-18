package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class GuessCheckTest {

  @ParameterizedTest
  @ValueSource(strings = {"Kaffee", "der Kaffee", "KAFFEE", "Kaffees", "Kafee", "kaffe", "Kaffe!"})
  void spellingsOfKaffeeAreRight(String guess) {
    assertThat(GuessCheck.isRight(guess, "Kaffee")).isTrue();
  }

  @ParameterizedTest
  @ValueSource(strings = {"Kakao", "Espresso", "Tee", "", "!!"})
  void otherWordsAreWrong(String guess) {
    assertThat(GuessCheck.isRight(guess, "Kaffee")).isFalse();
  }

  @Test
  void aShortWordAllowsNoTypo() {
    assertThat(GuessCheck.isRight("Tea", "Tee")).isFalse();
    assertThat(GuessCheck.isRight("Tees", "Tee")).isTrue();
  }

  @Test
  void aPluralEndingCountsBothWays() {
    assertThat(GuessCheck.isRight("Nudel", "Nudeln")).isTrue();
    assertThat(GuessCheck.isRight("Brötchen", "Brötchen")).isTrue();
  }

  @Test
  void swappedLettersAreOneTypo() {
    assertThat(GuessCheck.distance("kaffee", "kafefe")).isEqualTo(1);
    assertThat(GuessCheck.isRight("Kafefe", "Kaffee")).isTrue();
  }
}

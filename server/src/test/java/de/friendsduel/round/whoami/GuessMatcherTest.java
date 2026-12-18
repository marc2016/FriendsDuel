package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class GuessMatcherTest {

  private static final List<String> ANGELA_MERKEL = List.of("Angela Merkel", "Merkel", "Angie");

  @Test
  void merkelIsAValidFormOfAngelaMerkel() {
    assertThat(GuessMatcher.matches("merkel", ANGELA_MERKEL)).isTrue();
  }

  @Test
  void angelaMerklWithOneLetterMissingIsRecognised() {
    assertThat(GuessMatcher.matches("Angela Merkl", ANGELA_MERKEL)).isTrue();
  }

  @Test
  void aFormShorterThan5LettersAllowsNoTypo() {
    assertThat(GuessMatcher.matches("Emo", List.of("Emu"))).isFalse();
  }

  @Test
  void aFormOf10LettersOrMoreAllowsTwoTypos() {
    assertThat(GuessMatcher.matches("Angla Merkl", ANGELA_MERKEL)).isTrue();
  }

  @Test
  void twoSwappedLettersCountAsOneTypo() {
    assertThat(GuessMatcher.matches("Merkle", ANGELA_MERKEL)).isTrue();
  }
}

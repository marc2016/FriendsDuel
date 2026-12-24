package de.friendsduel.whisper;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class WhisperSentenceRulesTest {

  private static WhisperSentence sentence(String text) {
    return new WhisperSentence("whisper-ti-0001", "tiere", text);
  }

  @Test
  void aSentenceHasAtMost60Characters() {
    assertThat(WhisperSentenceRules.violationsOf(sentence("a".repeat(60)))).isEmpty();
    assertThat(WhisperSentenceRules.violationsOf(sentence("a".repeat(61))))
        .containsExactly("Der Satz ist länger als 60 Zeichen.");
  }

  @Test
  void aSentenceIsNeverBlank() {
    assertThat(WhisperSentenceRules.violationsOf(sentence(" "))).containsExactly("Der Satz fehlt.");
  }
}

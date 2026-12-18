package de.friendsduel.words;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class WordTextTest {

  @Test
  void aWordIsNormalizedToLowerCaseWithUmlautsSpelledOutAccentsAndArticleRemoved() {
    assertThat(WordText.normalized("Die Elbe")).isEqualTo("elbe");
    assertThat(WordText.normalized("Österreich")).isEqualTo("oesterreich");
    assertThat(WordText.normalized("Gießen")).isEqualTo("giessen");
    assertThat(WordText.normalized("Besançon")).isEqualTo("besancon");
    assertThat(WordText.normalized("Baden-Baden")).isEqualTo("badenbaden");
  }
}

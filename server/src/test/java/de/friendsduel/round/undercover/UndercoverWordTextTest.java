package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class UndercoverWordTextTest {

  @Test
  void spellingDoesNotCount() {
    assertThat(UndercoverWordText.normalized("Der Süße Kaffée!")).isEqualTo("suessekaffee");
    assertThat(UndercoverWordText.normalized("Chili con Carne")).isEqualTo("chiliconcarne");
  }

  @Test
  void aClueContainingTheWordGivesItAway() {
    assertThat(UndercoverWordText.contains("Kaffeebohne", "Kaffee")).isTrue();
    assertThat(UndercoverWordText.contains("KAFFEE!", "Kaffee")).isTrue();
    assertThat(UndercoverWordText.contains("kein Tee", "Kaffee")).isFalse();
    assertThat(UndercoverWordText.contains("heiß", "Kaffee")).isFalse();
  }
}

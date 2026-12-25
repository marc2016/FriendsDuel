package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class NicknameTest {

  @Test
  void acceptsNicknameOfExactlyTwoCharacters() {
    assertThat(new Nickname("Al").value()).isEqualTo("Al");
  }

  @Test
  void acceptsNicknameOfExactlyTwentyCharacters() {
    assertThat(new Nickname("Maximilian-Alexander").value()).hasSize(20);
  }

  @Test
  void rejectsNicknameOfOnlySpaces() {
    assertThatThrownBy(() -> new Nickname("     "))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("2 bis 20 Zeichen");
  }

  @Test
  void doesNotCountSpacesAtTheEdges() {
    assertThat(new Nickname("  Marc ").value()).isEqualTo("Marc");
  }

  @Test
  void rejectsMissingNickname() {
    assertThatThrownBy(() -> new Nickname(null))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("2 bis 20 Zeichen");
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "An\u200Bna",
        "\u202EAnna",
        "Anna\u2060",
        "An\u00ADna",
        "An\u0007na",
        "An\u200Dna",
        "Anna\u3164"
      })
  void leavesOutCharactersNobodyCanSee(String typed) {
    assertThat(new Nickname(typed)).isEqualTo(new Nickname("Anna"));
  }

  @Test
  void rejectsANicknameOfInvisibleCharactersOnly() {
    assertThatThrownBy(() -> new Nickname("\u200B\u200B\u200B\u3164"))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("2 bis 20 Zeichen");
  }

  @Test
  void spacesOfOtherKindsAndSeveralInARowAreOneSpace() {
    assertThat(new Nickname("Anna\u00A0 \u2003Lena").value()).isEqualTo("Anna Lena");
  }

  @Test
  void theSameLetterInTwoPartsIsTheSameName() {
    assertThat(new Nickname("Ju\u0308rgen")).isEqualTo(new Nickname("J\u00FCrgen"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"👩‍🚀 Ida", "👩🏽‍🚀 Ida", "❤️‍🔥 Ida", "Zoë-Çelik", "Мария", "O'Neil"})
  void keepsEmojiAndLettersOfOtherLanguages(String typed) {
    assertThat(new Nickname(typed).value()).isEqualTo(typed);
  }
}

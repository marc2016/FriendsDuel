package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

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
}

package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class NicknameTest {

  @Test
  void rejectsNicknameOfOnlySpaces() {
    assertThatThrownBy(() -> Nickname.validated("     "))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("2 bis 20 Zeichen");
  }

  @Test
  void doesNotCountSpacesAtTheEdges() {
    assertThat(Nickname.validated("  Marc ")).isEqualTo("Marc");
  }

  @Test
  void rejectsMissingNickname() {
    assertThatThrownBy(() -> Nickname.validated(null))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("2 bis 20 Zeichen");
  }
}

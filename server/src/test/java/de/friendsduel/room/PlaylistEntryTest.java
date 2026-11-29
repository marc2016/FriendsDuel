package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Map;
import org.junit.jupiter.api.Test;

class PlaylistEntryTest {

  @Test
  void rejectsAMultiplierAboveFive() {
    assertThatThrownBy(() -> new PlaylistEntry("testRound", Map.of("points", 10), 6))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Multiplikator muss zwischen 1 und 5 liegen.");
  }
}

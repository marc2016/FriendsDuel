package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;

class MajorityGameSettingsTest {

  @Test
  void packNameWithoutAPackIsRejected() {
    assertThatThrownBy(() -> new MajorityGameSettings(5, null, "Alltag & Zuhause", 30, 12))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }
}

package de.friendsduel.round.picturewhispers;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;

class PictureWhispersSettingsTest {

  @Test
  void lessThan30SecondsToDrawAreRejected() {
    assertThatThrownBy(() -> new PictureWhispersSettings(null, null, 29, 30, 1))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zeit zum Zeichnen muss zwischen 30 und 120 Sekunden liegen.");
  }

  @Test
  void theOtherLimitsAreInclusiveAndEveryValueBeyondThemIsRejectedWithItsReason() {
    new PictureWhispersSettings(null, null, 30, 15, 1);
    new PictureWhispersSettings("tiere", "Tiere", 120, 90, 10);

    assertThatThrownBy(() -> new PictureWhispersSettings(null, null, 121, 30, 1))
        .hasMessage("Die Zeit zum Zeichnen muss zwischen 30 und 120 Sekunden liegen.");
    for (int seconds : new int[] {14, 91}) {
      assertThatThrownBy(() -> new PictureWhispersSettings(null, null, 60, seconds, 1))
          .hasMessage("Die Zeit zum Beschreiben muss zwischen 15 und 90 Sekunden liegen.");
    }
    for (int points : new int[] {0, 11}) {
      assertThatThrownBy(() -> new PictureWhispersSettings(null, null, 60, 30, points))
          .hasMessage("Die Punkte je Stimme müssen zwischen 1 und 10 liegen.");
    }
  }

  @Test
  void aPackNameWithoutAPackIsRejected() {
    assertThatThrownBy(() -> new PictureWhispersSettings(null, "Tiere", 60, 30, 1))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }
}

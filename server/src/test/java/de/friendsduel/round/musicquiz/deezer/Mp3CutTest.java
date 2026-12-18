package de.friendsduel.round.musicquiz.deezer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class Mp3CutTest {

  private static final int THIRTY_SECONDS = (int) Math.ceil(30 / SilentMp3.FRAME_SECONDS);

  @Test
  void theCutHoldsTheFramesOfTheAskedSecondsAndEndsAtAFrame() {
    byte[] preview = SilentMp3.of(THIRTY_SECONDS);

    for (int seconds : new int[] {2, 5, 10, 20}) {
      byte[] cut = Mp3Cut.firstSeconds(preview, seconds);

      assertThat(cut.length % SilentMp3.FRAME_LENGTH).isZero();
      assertThat(Mp3Cut.secondsOf(cut)).isBetween((double) seconds, seconds + 0.03);
    }
  }

  @Test
  void theCutDropsTheTagsAndTheInfoFrameThatNameTheSong() {
    byte[] preview = SilentMp3.tagged(THIRTY_SECONDS, "99 Luftballons");

    byte[] cut = Mp3Cut.firstSeconds(preview, 2);

    assertThat(new String(cut, StandardCharsets.ISO_8859_1))
        .doesNotContain("Luftballons", "ID3", "TAG", "Info");
    assertThat(cut[0] & 0xff).isEqualTo(0xff);
    assertThat(Mp3Cut.secondsOf(cut)).isCloseTo(2, within(0.03));
  }

  @Test
  void thirtySecondsGiveTheWholePreviewWithoutTags() {
    byte[] preview = SilentMp3.tagged(THIRTY_SECONDS, "99 Luftballons");

    byte[] whole = Mp3Cut.firstSeconds(preview, 30);

    assertThat(whole.length).isEqualTo(THIRTY_SECONDS * SilentMp3.FRAME_LENGTH);
  }

  @Test
  void bytesThatAreNoMp3GiveNothing() {
    assertThat(Mp3Cut.firstSeconds("<html>no</html>".getBytes(StandardCharsets.UTF_8), 5))
        .isEmpty();
  }
}

package de.friendsduel.round.picturezoom;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.time.Duration;
import org.junit.jupiter.api.Test;

class ZoomStagesTest {

  @Test
  void stage0ShowsATenthAndStage20TheWholePicture() {
    assertThat(ZoomStages.shareAt(0)).isCloseTo(0.1, within(1e-9));
    assertThat(ZoomStages.shareAt(20)).isCloseTo(1, within(1e-9));
    assertThat(ZoomStages.shareAt(11) / ZoomStages.shareAt(10))
        .isCloseTo(ZoomStages.shareAt(1) / ZoomStages.shareAt(0), within(1e-9));
  }

  @Test
  void with25SecondsAStageLasts1_25Seconds() {
    assertThat(ZoomStages.stageDuration(25)).isEqualTo(Duration.ofMillis(1250));
    assertThat(ZoomStages.stageAfter(Duration.ofMillis(1249), 25)).isZero();
    assertThat(ZoomStages.stageAfter(Duration.ofMillis(1250), 25)).isEqualTo(1);
    assertThat(ZoomStages.stageAfter(Duration.ofSeconds(60), 25)).isEqualTo(20);
  }

  @Test
  void pointsStartAt50AndDropBy2PerStage() {
    assertThat(ZoomStages.pointsAt(0)).isEqualTo(50);
    assertThat(ZoomStages.pointsAt(7)).isEqualTo(36);
    assertThat(PictureZoomRoundType.pointsAt(20)).isEqualTo(10);
  }

  @Test
  void aFocusAtTheEdgeIsPushedIntoThePicture() {
    assertThat(ZoomStages.startAt(0, 0.0)).isZero();
    assertThat(ZoomStages.startAt(0, 1.0)).isCloseTo(0.9, within(1e-9));
    assertThat(ZoomStages.startAt(0, 0.5)).isCloseTo(0.45, within(1e-9));
  }

  @Test
  void aStageLiesInsideTheNextOne() {
    for (double focus : new double[] {0, 0.3, 0.5, 1}) {
      for (int stage = 0; stage < 20; stage++) {
        var frame = ZoomStages.frameInNext(stage, focus, focus);
        assertThat(frame.left()).isBetween(-1e-9, 1 - frame.size() + 1e-9);
        assertThat(frame.top()).isBetween(-1e-9, 1 - frame.size() + 1e-9);
        assertThat(frame.size()).isLessThan(1);
      }
    }
  }
}

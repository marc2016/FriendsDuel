package de.friendsduel.places;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class MapPointTest {

  private static final MapPoint BERLIN = new MapPoint(52.52, 13.405);
  private static final MapPoint MUNICH = new MapPoint(48.1372, 11.5755);

  @Test
  void theDistanceIsInWholeKilometresAsTheCrowFlies() {
    assertThat(BERLIN.kilometresTo(MUNICH)).isBetween(503, 506);
    assertThat(MUNICH.kilometresTo(BERLIN)).isEqualTo(BERLIN.kilometresTo(MUNICH));
    assertThat(BERLIN.kilometresTo(BERLIN)).isZero();
  }

  @Test
  void aPointReadsBackFromItsText() {
    assertThat(BERLIN.text()).isEqualTo("52.5200 13.4050");
    assertThat(MapPoint.read(BERLIN.text())).contains(BERLIN);
  }

  @ParameterizedTest
  @ValueSource(
      strings = {"", "Berlin", "52.5", "52,5 13,4", "48.85 2.35", "60.0 10.0", "NaN NaN", "1e1 9"})
  void whatIsNoPointOnTheMapIsNotRead(String text) {
    assertThat(MapPoint.read(text)).isEmpty();
  }

  @Test
  void aPointAwayLiesThatFarOffButNeverBesideTheMap() {
    assertThat(BERLIN.away(100, 1).kilometresTo(BERLIN)).isBetween(98, 102);
    assertThat(MUNICH.away(900, Math.PI).isOnTheMap()).isTrue();
  }
}

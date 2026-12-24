package de.friendsduel.round.samewavelength;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class DialTest {

  @ParameterizedTest
  @CsvSource({"50,4", "46,4", "54,4", "45,3", "58,3", "41,2", "62,2", "37,0", "63,0", "0,0"})
  void theCloserThePointerTheMorePoints(int position, int points) {
    assertThat(Dial.points(50, position)).isEqualTo(points);
  }

  @Test
  void theMiddleIsTheAverageOfAllPointersWithHalvesRoundedUp() {
    assertThat(Dial.middle(List.of())).isEmpty();
    assertThat(Dial.middle(List.of(at(20), at(41)))).hasValue(31);
    assertThat(Dial.middle(List.of(at(0), at(10), at(100)))).hasValue(37);
  }

  @Test
  void onlyAClearMajorityForTheRightSideCounts() {
    var left = new WavelengthTip("Carla", WavelengthSide.LEFT);
    var right = new WavelengthTip("Dirk", WavelengthSide.RIGHT);

    assertThat(Dial.majorityIsRight(List.of(left), WavelengthSide.LEFT)).isTrue();
    assertThat(Dial.majorityIsRight(List.of(left, right), WavelengthSide.LEFT)).isFalse();
    assertThat(Dial.majorityIsRight(List.of(), WavelengthSide.LEFT)).isFalse();
  }

  private static WavelengthPointer at(int position) {
    return new WavelengthPointer("P" + position, position, true);
  }
}

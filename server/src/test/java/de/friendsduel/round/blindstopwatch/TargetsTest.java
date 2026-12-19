package de.friendsduel.round.blindstopwatch;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class TargetsTest {

  @Test
  void aFixedTargetIsTenEveryHeat() {
    assertThat(Targets.of(StopwatchTarget.TEN, 7, 3)).containsExactly(10, 10, 10);
  }

  @Test
  void changingTargetsComeFromSevenTenAndFifteenNeverTwiceInARow() {
    for (long seed = 0; seed < 200; seed++) {
      List<Integer> targets = Targets.of(StopwatchTarget.CHANGING, seed, 5);
      assertThat(targets).hasSize(5).allMatch(target -> List.of(7, 10, 15).contains(target));
      for (int heat = 1; heat < targets.size(); heat++) {
        assertThat(targets.get(heat)).isNotEqualTo(targets.get(heat - 1));
      }
    }
  }

  @Test
  void theSameSeedGivesTheSameTargets() {
    assertThat(Targets.of(StopwatchTarget.CHANGING, 42, 5))
        .isEqualTo(Targets.of(StopwatchTarget.CHANGING, 42, 5));
  }
}

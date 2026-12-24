package de.friendsduel.round.reactionround;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class WaitingTimeTest {

  @Test
  void liesBetweenTwoAndSevenSeconds() {
    for (long seed = 0; seed < 200; seed++) {
      for (int heat = 0; heat < 10; heat++) {
        assertThat(WaitingTime.of(seed, heat))
            .isBetween(Duration.ofSeconds(2), Duration.ofSeconds(7));
      }
    }
  }

  @Test
  void theSameSeedGivesTheSameWaitingTimes() {
    assertThat(heatsOf(42)).isEqualTo(heatsOf(42));
  }

  @Test
  void theHeatsOfARoundDoNotAllWaitAlike() {
    assertThat(heatsOf(7).stream().distinct().count()).isGreaterThan(1);
  }

  private static List<Duration> heatsOf(long seed) {
    return IntStream.range(0, 10).mapToObj(heat -> WaitingTime.of(seed, heat)).toList();
  }
}

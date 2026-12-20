package de.friendsduel.round.stackingtower;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.InputStream;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

class SwingTest {

  record Case(int durationMillis, int width, int height, int number, int position) {}

  @Test
  void theSharedCasesHoldOnTheServerAsInTheBrowser() throws Exception {
    try (InputStream in = getClass().getResourceAsStream("/stacking-tower/swing-cases.json")) {
      List<Case> cases =
          JsonMapper.builder().build().readValue(in, new TypeReference<List<Case>>() {});
      assertThat(cases).hasSizeGreaterThan(5);
      for (Case c : cases) {
        assertThat(Swing.position(c.durationMillis(), c.width(), c.height(), c.number()))
            .as("%s", c)
            .isEqualTo(c.position());
      }
    }
  }

  @Test
  void afterTwoAndAHalfSecondsTheFirstBrickTurnedAtSixtyAndStandsAtFortyFive() {
    assertThat(Swing.exact(2500, 40, 0, 1)).isEqualTo(45.0);
  }

  @Test
  void anEvenBrickStartsRightAndRunsLeft() {
    assertThat(Swing.position(0, 10, 1, 2)).isEqualTo(90);
    assertThat(Swing.speed(1)).isEqualTo(34);
    assertThat(Swing.exact(100, 10, 1, 2))
        .isCloseTo(86.6, org.assertj.core.data.Offset.offset(1e-9));
  }

  @Test
  void theSpeedGrowsWithTheTowerUpToNinety() {
    assertThat(Swing.speed(0)).isEqualTo(30);
    assertThat(Swing.speed(5)).isEqualTo(50);
    assertThat(Swing.speed(15)).isEqualTo(90);
    assertThat(Swing.speed(20)).isEqualTo(90);
  }

  @Test
  void halvesRoundUp() {
    // 30 units a second: 15 ms are 0.45, 17 ms 0.51 units.
    assertThat(Swing.position(15, 40, 0, 1)).isZero();
    assertThat(Swing.position(17, 40, 0, 1)).isEqualTo(1);
    assertThat(Swing.position(50, 40, 0, 1)).isEqualTo(2);
  }
}

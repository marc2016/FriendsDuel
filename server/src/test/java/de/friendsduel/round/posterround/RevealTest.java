package de.friendsduel.round.posterround;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class RevealTest {

  @ParameterizedTest
  @CsvSource({"0, 0", "2999, 0", "3000, 1", "13500, 4", "29999, 9", "30000, 10", "40000, 10"})
  void withThirtySecondsUntilSharpThePosterGoesUpOneStageEveryThreeSeconds(
      long revealedMillis, int stage) {
    assertThat(Reveal.stageAfter(Duration.ofMillis(revealedMillis), 30)).isEqualTo(stage);
  }

  @Test
  void withFifteenSecondsUntilSharpStageFourEndsSevenAndAHalfSecondsAfterTheRevealBegan() {
    assertThat(Reveal.nextStageAfter(4, 15)).contains(Duration.ofMillis(7500));
  }

  @Test
  void aSharpPosterHasNoNextStage() {
    assertThat(Reveal.nextStageAfter(10, 30)).isEmpty();
  }

  @ParameterizedTest
  @CsvSource({"0, 50", "1, 46", "5, 30", "10, 10"})
  void aPosterIsWorthFiftyPointsAtFirstAndFourPointsLessWithEachStage(int stage, int points) {
    assertThat(Reveal.pointsAt(stage, false)).isEqualTo(points);
  }

  @Test
  void pixelBlocksGetFinerWithEachStageUntilThePosterIsSharp() {
    assertThat(IntStream.range(0, 10).map(stage -> Reveal.blocksAcross(stage).orElseThrow()))
        .containsExactly(5, 7, 9, 12, 16, 22, 30, 42, 60, 90);
    assertThat(Reveal.blocksAcross(10)).isEmpty();
  }

  @Test
  void pixelBlocksAreSquareOnTheTwoByThreePosterSoOneAndAHalfTimesAsManyGoDown() {
    assertThat(IntStream.range(0, 10).map(stage -> Reveal.blocksDown(stage).orElseThrow()))
        .containsExactly(8, 11, 14, 18, 24, 33, 45, 63, 90, 135);
    assertThat(Reveal.blocksDown(10)).isEmpty();
  }

  @Test
  void tilesStartWithTwoOfTwentyFourAndShowAllOfThemWhenSharp() {
    assertThat(IntStream.rangeClosed(0, 10).map(stage -> Reveal.visibleTiles(stage, 7).size()))
        .containsExactly(2, 4, 6, 9, 11, 13, 15, 17, 20, 22, 24);
  }

  @Test
  void tilesThatAreVisibleStayVisibleAtEveryLaterStage() {
    for (int stage = 0; stage < 10; stage++) {
      assertThat(Reveal.visibleTiles(stage + 1, 7)).containsAll(Reveal.visibleTiles(stage, 7));
    }
  }
}

package de.friendsduel.round.posterround;

import static de.friendsduel.round.posterround.PosterReveal.BOTH;
import static de.friendsduel.round.posterround.PosterReveal.PIXELS;
import static de.friendsduel.round.posterround.PosterReveal.TILES;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;

class RevealTest {

  @ParameterizedTest
  @CsvSource({"0, 0", "2999, 0", "3000, 1", "13500, 4", "29999, 9", "30000, 10", "40000, 10"})
  void withThirtySecondsUntilSharpThePosterGoesUpOneStageEveryThreeSeconds(
      long revealedMillis, int stage) {
    assertThat(Reveal.stageAfter(PIXELS, Duration.ofMillis(revealedMillis), 30)).isEqualTo(stage);
  }

  @Test
  void withFifteenSecondsUntilSharpStageFourEndsSevenAndAHalfSecondsAfterTheRevealBegan() {
    assertThat(Reveal.nextStageAfter(PIXELS, 4, 15)).contains(Duration.ofMillis(7500));
  }

  @Test
  void aSharpPosterHasNoNextStage() {
    assertThat(Reveal.nextStageAfter(PIXELS, 10, 30)).isEmpty();
  }

  @ParameterizedTest
  @CsvSource({"0, 50", "1, 46", "5, 30", "10, 10"})
  void aPosterIsWorthFiftyPointsAtFirstAndFourPointsLessWithEachStage(int stage, int points) {
    assertThat(Reveal.pointsAt(PIXELS, stage, false)).isEqualTo(points);
  }

  @Test
  void pixelBlocksGetFinerWithEachStageUntilThePosterIsSharp() {
    assertThat(
            IntStream.range(0, 10).map(stage -> Reveal.blocksAcross(PIXELS, stage).orElseThrow()))
        .containsExactly(5, 7, 9, 12, 16, 22, 30, 42, 60, 90);
    assertThat(Reveal.blocksAcross(PIXELS, 10)).isEmpty();
  }

  @Test
  void pixelBlocksAreSquareOnTheTwoByThreePosterSoOneAndAHalfTimesAsManyGoDown() {
    assertThat(IntStream.range(0, 10).map(stage -> Reveal.blocksDown(PIXELS, stage).orElseThrow()))
        .containsExactly(8, 11, 14, 18, 24, 33, 45, 63, 90, 135);
    assertThat(Reveal.blocksDown(PIXELS, 10)).isEmpty();
  }

  @ParameterizedTest
  @EnumSource(names = {"TILES", "BOTH"})
  void tilesAppearOneAfterTheOtherUntilAllTwentyFourAreShown(PosterReveal reveal) {
    assertThat(Reveal.sharpStageOf(reveal)).isEqualTo(23);
    assertThat(IntStream.rangeClosed(0, 23).map(stage -> Reveal.visibleTiles(stage, 7).size()))
        .containsExactlyElementsOf(IntStream.rangeClosed(1, 24).boxed().toList());
  }

  @Test
  void theLastTileAppearsWhenThePosterIsToBeSharp() {
    assertThat(Reveal.nextStageAfter(TILES, 22, 30)).contains(Duration.ofSeconds(30));
    assertThat(Reveal.nextStageAfter(TILES, 23, 30)).isEmpty();
  }

  @ParameterizedTest
  @ValueSource(ints = {10, 17, 30, 45, 90})
  void atTheMomentOfAStageThatStageIsReachedAndJustBeforeItIsNot(int secondsUntilSharp) {
    for (int stage = 0; stage < 23; stage++) {
      Duration next = Reveal.nextStageAfter(TILES, stage, secondsUntilSharp).orElseThrow();

      assertThat(Reveal.stageAfter(TILES, next, secondsUntilSharp)).isEqualTo(stage + 1);
      assertThat(Reveal.stageAfter(TILES, next.minusMillis(1), secondsUntilSharp)).isEqualTo(stage);
    }
  }

  @Test
  void withTilesThePointsAlsoFallFromFiftyToTen() {
    assertThat(IntStream.of(0, 1, 2, 11, 23).map(stage -> Reveal.pointsAt(TILES, stage, false)))
        .containsExactly(50, 48, 47, 31, 10);
  }

  @Test
  void pixelatedTilesGetFinerFromTheCoarsestToTheFinestBlocks() {
    assertThat(Reveal.blocksAcross(BOTH, 0)).hasValue(5);
    assertThat(Reveal.blocksAcross(BOTH, 22)).hasValue(90);
    assertThat(Reveal.blocksAcross(BOTH, 23)).isEmpty();
    assertThat(Reveal.blocksAcross(TILES, 0)).isEmpty();
  }

  @Test
  void tilesThatAreVisibleStayVisibleAtEveryLaterStage() {
    for (int stage = 0; stage < 23; stage++) {
      assertThat(Reveal.visibleTiles(stage + 1, 7)).containsAll(Reveal.visibleTiles(stage, 7));
    }
  }
}

package de.friendsduel.round.drawingguess;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PictureScoringTest {

  private static final Instant START = Instant.parse("2026-12-18T20:00:00Z");
  private static final TimeLimit EIGHTY_SECONDS = new TimeLimit(START, START.plusSeconds(80));

  @ParameterizedTest
  @CsvSource({"0, 10", "20000, 8", "50000, 4", "79500, 1", "80000, 1"})
  void givesThePointsTimesTheTimeLeftRoundedUpAndAtLeastOne(long millis, int points) {
    assertThat(PictureScoring.pointsFor(10, EIGHTY_SECONDS, START.plusMillis(millis)))
        .isEqualTo(points);
  }
}

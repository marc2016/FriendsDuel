package de.friendsduel.round.taprace;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class BucketTest {

  private static final Instant START = Instant.parse("2026-12-19T20:00:00Z");

  private static Instant after(long millis) {
    return START.plusMillis(millis);
  }

  @Test
  void aScriptGetsAtMostSevenTapsInTheFirstHalfSecond() {
    Bucket.Taken taken = Bucket.emptyFrom(START).take(50, after(500));

    assertThat(taken.counted()).isEqualTo(7);
  }

  @Test
  void aScriptReportingAHundredTapsASecondNeedsEightSecondsToTheFinish() {
    Bucket bucket = Bucket.emptyFrom(START);
    int taps = 0;
    long millis = 0;
    while (taps < TapRaceRules.DISTANCE) {
      millis += 10;
      Bucket.Taken taken = bucket.take(1, after(millis));
      taps += taken.counted();
      bucket = taken.bucket();
    }

    assertThat(millis).isGreaterThanOrEqualTo(8000);
  }

  @Test
  void twelveTapsASecondAllCount() {
    Bucket bucket = Bucket.emptyFrom(START);
    int counted = 0;
    for (int report = 1; report <= 20; report++) {
      Bucket.Taken taken = bucket.take(3, after(report * 250L));
      counted += taken.counted();
      bucket = taken.bucket();
    }

    assertThat(counted).isEqualTo(60);
  }

  @Test
  void aShortGapIsMadeUpForAtMostFifteenTaps() {
    Bucket.Taken first = Bucket.emptyFrom(START).take(30, after(2000));
    assertThat(first.counted()).isEqualTo(15);

    Bucket.Taken late = first.bucket().take(30, after(3000));

    assertThat(late.counted()).isEqualTo(15);
  }

  @Test
  void fractionsOfTapsCarryOverToTheNextReport() {
    Bucket.Taken first = Bucket.emptyFrom(START).take(5, after(100));
    assertThat(first.counted()).isEqualTo(1);

    Bucket.Taken second = first.bucket().take(5, after(200));

    assertThat(second.counted()).isEqualTo(2);
  }
}

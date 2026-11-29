package de.friendsduel.connection;

import static java.util.concurrent.TimeUnit.MILLISECONDS;
import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.Test;

class ScheduledRoomTimerTest {

  private static final Instant NOW = Instant.parse("2026-11-28T20:00:00Z");

  @Test
  void runsTheActionOnlyOnceTheMomentHasComeAccordingToTheClock() throws Exception {
    var ran = new CountDownLatch(1);
    try (var timer = new ScheduledRoomTimer(Clock.fixed(NOW, ZoneOffset.UTC))) {
      timer.schedule(NOW.plusMillis(500), ran::countDown);

      assertThat(ran.await(100, MILLISECONDS)).isFalse();
      assertThat(ran.await(5, SECONDS)).isTrue();
    }
  }
}

package de.friendsduel.connection;

import static java.util.concurrent.TimeUnit.MILLISECONDS;
import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.awaitility.Awaitility.await;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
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

  @Test
  void neverRunsAnActionBeforeAMomentBetweenTwoMilliseconds() throws Exception {
    var clock = new RunningClock();
    var ranEarly = new ConcurrentLinkedQueue<Instant>();
    var ran = new CountDownLatch(20);
    try (var timer = new ScheduledRoomTimer(clock)) {
      for (int action = 0; action < 20; action++) {
        Instant moment = clock.instant().plusNanos(1_900_000);
        timer.schedule(
            moment,
            () -> {
              if (clock.instant().isBefore(moment)) {
                ranEarly.add(moment);
              }
              ran.countDown();
            });
      }

      assertThat(ran.await(5, SECONDS)).isTrue();
      assertThat(ranEarly).isEmpty();
    }
  }

  @Test
  void aFailingActionIsLoggedAndLaterActionsStillRun(CapturedOutput output) throws Exception {
    var ran = new CountDownLatch(1);
    try (var timer = new ScheduledRoomTimer(Clock.fixed(NOW, ZoneOffset.UTC))) {
      timer.schedule(
          NOW,
          () -> {
            throw new IllegalStateException("round could not end");
          });
      timer.schedule(NOW, ran::countDown);

      assertThat(ran.await(5, SECONDS)).isTrue();
      await().atMost(5, SECONDS).until(() -> output.getOut().contains("round could not end"));
    }
  }

  @Test
  void anActionScheduledWhileTheServerShutsDownDoesNotFail() {
    var timer = new ScheduledRoomTimer(Clock.fixed(NOW, ZoneOffset.UTC));
    timer.close();

    assertThatCode(() -> timer.schedule(NOW, () -> {})).doesNotThrowAnyException();
  }

  private static final class RunningClock extends Clock {

    private final long startedAt = System.nanoTime();

    @Override
    public Instant instant() {
      return NOW.plusNanos(System.nanoTime() - startedAt);
    }

    @Override
    public ZoneOffset getZone() {
      return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(ZoneId zone) {
      throw new UnsupportedOperationException();
    }
  }
}

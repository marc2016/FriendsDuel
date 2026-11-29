package de.friendsduel.connection;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
class ScheduledRoomTimer implements RoomTimer, AutoCloseable {

  private static final Logger LOG = LoggerFactory.getLogger(ScheduledRoomTimer.class);

  private final Clock clock;
  private final ScheduledExecutorService executor =
      Executors.newSingleThreadScheduledExecutor(Thread.ofPlatform().daemon().factory());

  ScheduledRoomTimer(Clock clock) {
    this.clock = clock;
  }

  @Override
  public void schedule(Instant moment, Runnable action) {
    if (executor.isShutdown()) {
      return;
    }
    executor.schedule(
        () -> runLoggingFailure(action),
        Duration.between(clock.instant(), moment).toMillis(),
        TimeUnit.MILLISECONDS);
  }

  private static void runLoggingFailure(Runnable action) {
    try {
      action.run();
    } catch (RuntimeException failure) {
      LOG.error("A scheduled action of a room failed", failure);
    }
  }

  @Override
  public void close() {
    executor.shutdownNow();
  }
}

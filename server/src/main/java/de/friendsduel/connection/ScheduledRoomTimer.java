package de.friendsduel.connection;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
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
    try {
      executor.schedule(
          () -> runLoggingFailure(action),
          Duration.between(clock.instant(), moment).toMillis(),
          TimeUnit.MILLISECONDS);
    } catch (RejectedExecutionException shuttingDown) {
      // Rooms are saved on shutdown and their deadlines scheduled again after the restart.
    }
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

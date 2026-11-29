package de.friendsduel.connection;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.springframework.stereotype.Component;

@Component
class ScheduledRoomTimer implements RoomTimer, AutoCloseable {

  private final Clock clock;
  private final ScheduledExecutorService executor =
      Executors.newSingleThreadScheduledExecutor(Thread.ofPlatform().daemon().factory());

  ScheduledRoomTimer(Clock clock) {
    this.clock = clock;
  }

  @Override
  public void schedule(Instant moment, Runnable action) {
    executor.schedule(
        action, Duration.between(clock.instant(), moment).toMillis(), TimeUnit.MILLISECONDS);
  }

  @Override
  public void close() {
    executor.shutdownNow();
  }
}

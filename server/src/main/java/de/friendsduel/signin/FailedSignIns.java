package de.friendsduel.signin;

import de.friendsduel.room.RejectionException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

public final class FailedSignIns {

  private static final int FAILED_ATTEMPTS_BEFORE_LOCK = 5;
  private static final Duration LOCK_DURATION = Duration.ofMinutes(5);

  private record FailedAttempts(int count, Instant lockedUntil) {

    static final FailedAttempts NONE = new FailedAttempts(0, null);

    boolean isLockedAt(Instant now) {
      return lockedUntil != null && now.isBefore(lockedUntil);
    }

    boolean lockIsOverAt(Instant now) {
      return lockedUntil != null && !now.isBefore(lockedUntil);
    }

    FailedAttempts followedByAnotherAt(Instant now) {
      int failed = count + 1;
      return new FailedAttempts(
          failed, failed >= FAILED_ATTEMPTS_BEFORE_LOCK ? now.plus(LOCK_DURATION) : null);
    }
  }

  private final Clock clock;
  private final Map<String, FailedAttempts> failedAttemptsByOrigin = new HashMap<>();

  public FailedSignIns(Clock clock) {
    this.clock = clock;
  }

  public synchronized void requireNotLocked(String origin) {
    Instant now = clock.instant();
    failedAttemptsByOrigin.values().removeIf(failed -> failed.lockIsOverAt(now));
    if (failedAttemptsByOrigin.getOrDefault(origin, FailedAttempts.NONE).isLockedAt(now)) {
      throw new RejectionException(
          "Zu viele Fehlversuche. Versuche es in %d Minuten noch einmal."
              .formatted(LOCK_DURATION.toMinutes()));
    }
  }

  public synchronized void failed(String origin) {
    Instant now = clock.instant();
    failedAttemptsByOrigin.put(
        origin,
        failedAttemptsByOrigin.getOrDefault(origin, FailedAttempts.NONE).followedByAnotherAt(now));
  }

  public synchronized void succeeded(String origin) {
    failedAttemptsByOrigin.remove(origin);
  }

  synchronized int rememberedOrigins() {
    return failedAttemptsByOrigin.size();
  }
}

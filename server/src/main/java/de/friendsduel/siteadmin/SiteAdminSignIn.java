package de.friendsduel.siteadmin;

import de.friendsduel.room.RejectionException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class SiteAdminSignIn {

  private static final int FAILED_ATTEMPTS_BEFORE_LOCK = 5;
  private static final Duration LOCK_DURATION = Duration.ofMinutes(5);

  private record FailedAttempts(int count, Instant lockedUntil) {

    static final FailedAttempts NONE = new FailedAttempts(0, null);

    boolean lockAt(Instant now) {
      return lockedUntil != null && now.isBefore(lockedUntil);
    }

    // Once a lock is over, counting starts again.
    FailedAttempts followedByAnotherAt(Instant now) {
      int failed = (lockedUntil == null ? count : 0) + 1;
      return new FailedAttempts(
          failed, failed >= FAILED_ATTEMPTS_BEFORE_LOCK ? now.plus(LOCK_DURATION) : null);
    }
  }

  private final byte[] secret;
  private final Clock clock;
  private final Map<String, FailedAttempts> failedAttemptsByOrigin = new HashMap<>();

  public SiteAdminSignIn(@Value("${friendsduel.site-admin.secret:}") String secret, Clock clock) {
    this.secret = secret.getBytes(StandardCharsets.UTF_8);
    this.clock = clock;
  }

  public synchronized void signIn(String origin, String attempt) {
    if (secret.length == 0) {
      throw new RejectionException("Der Admin-Bereich ist nicht eingerichtet.");
    }
    Instant now = clock.instant();
    FailedAttempts failed = failedAttemptsByOrigin.getOrDefault(origin, FailedAttempts.NONE);
    if (failed.lockAt(now)) {
      throw new RejectionException("Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.");
    }
    if (!isTheSecret(attempt)) {
      failedAttemptsByOrigin.put(origin, failed.followedByAnotherAt(now));
      throw new RejectionException("Das Geheimnis stimmt nicht.");
    }
    failedAttemptsByOrigin.remove(origin);
  }

  private boolean isTheSecret(String attempt) {
    return attempt != null
        && MessageDigest.isEqual(secret, attempt.getBytes(StandardCharsets.UTF_8));
  }
}

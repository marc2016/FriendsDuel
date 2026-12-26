package de.friendsduel.signin;

import de.friendsduel.room.RejectionException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * Slows down trying things out, such as passwords. Whoever tries, the key, has some attempts free;
 * from the last free one on each brings a wait, twice as long as the one before, up to the longest.
 * An attempt counts from its start, so that many at the same time are not all free, and is forgiven
 * once it turns out to be right.
 */
public final class AttemptLimit {

  /** After how many failed attempts to wait, how long, and when they are forgotten. */
  public record Rule(
      int freeAttempts, Duration firstWait, Duration longestWait, Duration remembered) {

    private @Nullable Duration waitAfter(int attempts) {
      if (attempts < freeAttempts) {
        return null;
      }
      // Beyond this many doublings every wait is the longest one.
      int doublings = Math.min(attempts - freeAttempts, 20);
      Duration wait = firstWait.multipliedBy(1L << doublings);
      return wait.compareTo(longestWait) > 0 ? longestWait : wait;
    }
  }

  private static final int REMEMBERED_KEYS = 10_000;

  private static final class Attempts {

    private final Map<String, Integer> countBySubject = new HashMap<>();
    private Instant waitUntil = Instant.MIN;
    private Instant forgottenAt = Instant.MIN;

    private int count() {
      return countBySubject.values().stream().mapToInt(Integer::intValue).sum();
    }
  }

  private final Clock clock;
  private final Rule rule;
  // The key whose last attempt is longest ago comes first and makes room for a new one, so that
  // made-up keys cannot fill the memory.
  private final Map<String, Attempts> attemptsByKey =
      new LinkedHashMap<>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Attempts> eldest) {
          return size() > REMEMBERED_KEYS;
        }
      };

  public AttemptLimit(Clock clock, Rule rule) {
    this.clock = clock;
    this.rule = rule;
  }

  public synchronized void requireNoWait(String key) {
    Instant now = clock.instant();
    attemptsByKey.values().removeIf(attempts -> !now.isBefore(attempts.forgottenAt));
    Attempts attempts = attemptsByKey.get(key);
    if (attempts != null && now.isBefore(attempts.waitUntil)) {
      throw new RejectionException(
          "Zu viele Fehlversuche. Versuche es in %s noch einmal."
              .formatted(inWords(Duration.between(now, attempts.waitUntil))));
    }
  }

  /** Counts an attempt at the subject, such as a username, unless the key still has to wait. */
  public synchronized void attempt(String key, String subject) {
    requireNoWait(key);
    Instant now = clock.instant();
    Attempts attempts = attemptsByKey.remove(key);
    if (attempts == null) {
      attempts = new Attempts();
    }
    attempts.countBySubject.merge(subject, 1, Integer::sum);
    Duration wait = rule.waitAfter(attempts.count());
    attempts.waitUntil = wait == null ? now : now.plus(wait);
    Instant remembered = now.plus(rule.remembered());
    attempts.forgottenAt = remembered.isAfter(attempts.waitUntil) ? remembered : attempts.waitUntil;
    attemptsByKey.put(key, attempts);
  }

  /** Like {@link #attempt}, but a subject the key has tried before does not count again. */
  public synchronized void attemptOnceAt(String key, String subject) {
    Attempts attempts = attemptsByKey.get(key);
    if (attempts == null || !attempts.countBySubject.containsKey(subject)) {
      attempt(key, subject);
    }
  }

  /** The attempts at other subjects stay: being right about one does not excuse guessing others. */
  public synchronized void succeeded(String key, String subject) {
    Attempts attempts = attemptsByKey.get(key);
    if (attempts == null) {
      return;
    }
    attempts.countBySubject.remove(subject);
    if (attempts.countBySubject.isEmpty()) {
      attemptsByKey.remove(key);
    } else if (rule.waitAfter(attempts.count()) == null) {
      attempts.waitUntil = Instant.MIN;
    }
  }

  synchronized int rememberedKeys() {
    return attemptsByKey.size();
  }

  private static String inWords(Duration wait) {
    long seconds = Math.max(1, wait.plusMillis(999).toSeconds());
    if (seconds < 60) {
      return seconds == 1 ? "einer Sekunde" : seconds + " Sekunden";
    }
    long minutes = (seconds + 59) / 60;
    return minutes == 1 ? "einer Minute" : minutes + " Minuten";
  }
}

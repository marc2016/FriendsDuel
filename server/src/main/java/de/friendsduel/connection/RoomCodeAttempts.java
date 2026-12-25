package de.friendsduel.connection;

import de.friendsduel.signin.AttemptLimit;
import java.time.Clock;
import java.time.Duration;
import java.util.Locale;
import org.springframework.stereotype.Component;

/**
 * Slows down trying room codes. All phones of an evening often share one address, so there is room
 * for typos, and the waits stay short: even so, one of 33 million codes cannot be found by trying.
 */
@Component
class RoomCodeAttempts {

  private static final AttemptLimit.Rule PER_ORIGIN =
      new AttemptLimit.Rule(
          20, Duration.ofSeconds(10), Duration.ofMinutes(1), Duration.ofMinutes(10));
  private static final int LONGEST_REMEMBERED = 10;

  private final AttemptLimit limit;

  RoomCodeAttempts(Clock clock) {
    this.limit = new AttemptLimit(clock, PER_ORIGIN);
  }

  void requireNoWait(String origin) {
    limit.requireNoWait(origin);
  }

  /** The same code again tells nothing new: an old link may ask for it after every reconnect. */
  void wrong(String origin, String code) {
    String known = code.substring(0, Math.min(code.length(), LONGEST_REMEMBERED));
    limit.attemptOnceAt(origin, known.toUpperCase(Locale.ROOT));
  }
}

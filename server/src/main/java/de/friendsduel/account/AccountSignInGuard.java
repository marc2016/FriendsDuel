package de.friendsduel.account;

import de.friendsduel.signin.AttemptLimit;
import java.time.Clock;
import java.time.Duration;
import java.util.Locale;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

/**
 * Limits wrong passwords per origin and, whatever the origin, per username. The wait of a username
 * stays short, because it also holds up the owner of the account.
 */
@Component
public class AccountSignInGuard {

  private static final Duration LOCK_OF_ORIGIN = Duration.ofMinutes(5);
  private static final AttemptLimit.Rule PER_ORIGIN =
      new AttemptLimit.Rule(5, LOCK_OF_ORIGIN, LOCK_OF_ORIGIN, LOCK_OF_ORIGIN);
  private static final AttemptLimit.Rule PER_USERNAME =
      new AttemptLimit.Rule(10, Duration.ofSeconds(30), Duration.ofMinutes(5), Duration.ofHours(1));
  private static final int LONGEST_USERNAME = 20;

  private final AttemptLimit perOrigin;
  private final AttemptLimit perUsername;

  public AccountSignInGuard(Clock clock) {
    this.perOrigin = new AttemptLimit(clock, PER_ORIGIN);
    this.perUsername = new AttemptLimit(clock, PER_USERNAME);
  }

  /** Counts an attempt to sign in, which {@link #succeeded} takes back. */
  synchronized void attempt(String origin, @Nullable String username) {
    String subject = subjectOf(username);
    perUsername.requireNoWait(subject);
    perOrigin.attempt(origin, subject);
    perUsername.attempt(subject, subject);
  }

  synchronized void succeeded(String origin, @Nullable String username) {
    String subject = subjectOf(username);
    perOrigin.succeeded(origin, subject);
    perUsername.succeeded(subject, subject);
  }

  /** Counts an attempt to confirm something with the password of an account signed in already. */
  void attemptToConfirm(String username) {
    String subject = subjectOf(username);
    perUsername.attempt(subject, subject);
  }

  void confirmed(String username) {
    String subject = subjectOf(username);
    perUsername.succeeded(subject, subject);
  }

  // Whether the username exists makes no difference, so that a wait does not tell. No username is
  // longer than the longest, so all longer ones count as one and do not fill the memory.
  private static String subjectOf(@Nullable String username) {
    if (username == null) {
      return "";
    }
    return username.length() > LONGEST_USERNAME ? "too long" : username.toLowerCase(Locale.ROOT);
  }
}

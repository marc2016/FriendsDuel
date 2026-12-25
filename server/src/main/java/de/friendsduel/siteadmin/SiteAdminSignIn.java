package de.friendsduel.siteadmin;

import de.friendsduel.room.RejectionException;
import de.friendsduel.signin.AttemptLimit;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class SiteAdminSignIn {

  private static final Logger LOG = LoggerFactory.getLogger(SiteAdminSignIn.class);
  private static final int SHORTEST_GOOD_SECRET = 16;

  private static final Duration LOCK = Duration.ofMinutes(5);
  private static final AttemptLimit.Rule PER_ORIGIN = new AttemptLimit.Rule(5, LOCK, LOCK, LOCK);
  private static final String THE_SECRET = "secret";

  private final byte[] secret;
  private final AttemptLimit attempts;

  public SiteAdminSignIn(@Value("${friendsduel.site-admin.secret:}") String secret, Clock clock) {
    this.secret = secret.getBytes(StandardCharsets.UTF_8);
    this.attempts = new AttemptLimit(clock, PER_ORIGIN);
    if (!secret.isEmpty() && secret.length() < SHORTEST_GOOD_SECRET) {
      LOG.warn(
          "The secret of the site admin (FRIENDSDUEL_SITE_ADMIN_SECRET) is short and easy to guess."
              + " Use at least {} characters.",
          SHORTEST_GOOD_SECRET);
    }
  }

  public synchronized void signIn(String origin, String attempt) {
    requireSetUp();
    attempts.attempt(origin, THE_SECRET);
    if (!isTheSecret(attempt)) {
      throw new RejectionException("Das Geheimnis stimmt nicht.");
    }
    attempts.succeeded(origin, THE_SECRET);
  }

  /** Without a secret the admin area is closed to everyone, super admins included. */
  public void requireSetUp() {
    if (secret.length == 0) {
      throw new RejectionException("Der Admin-Bereich ist nicht eingerichtet.");
    }
  }

  private boolean isTheSecret(String attempt) {
    return attempt != null
        && MessageDigest.isEqual(secret, attempt.getBytes(StandardCharsets.UTF_8));
  }
}

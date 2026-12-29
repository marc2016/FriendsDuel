package de.friendsduel.siteadmin;

import de.friendsduel.signin.KeyHash;
import de.friendsduel.signin.RandomKey;
import de.friendsduel.storage.SiteAdminKeyStore;
import java.time.Clock;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Component;

/** The keys with which devices stay signed in to the admin area. */
@Component
public class SiteAdminKeys {

  private static final Logger LOG = LoggerFactory.getLogger(SiteAdminKeys.class);

  /** Who does not come back for this long has to sign in again; each return starts it anew. */
  private static final Duration KEPT_SIGNED_IN = Duration.ofDays(90);

  private final SiteAdminKeyStore store;
  private final Clock clock;
  private final String secret;

  SiteAdminKeys(
      SiteAdminKeyStore store,
      Clock clock,
      @Value("${friendsduel.site-admin.secret:}") String secret) {
    this.store = store;
    this.clock = clock;
    this.secret = secret;
  }

  /** No key if it cannot be saved: the admin area stays usable while the database is away. */
  public Optional<String> issueTo(SiteAdmin admin) {
    String key = RandomKey.next();
    try {
      store.deleteExpired(clock.instant());
      store.add(hashOf(key), admin, clock.instant().plus(KEPT_SIGNED_IN));
      return Optional.of(key);
    } catch (DataAccessException failure) {
      LOG.error("The sign-in to the admin area could not be saved", failure);
      return Optional.empty();
    }
  }

  public Optional<SiteAdmin> resume(String key) {
    if (key == null || secret.isEmpty()) {
      return Optional.empty();
    }
    String hash = hashOf(key);
    Optional<SiteAdmin> admin = store.withKey(hash, clock.instant());
    if (admin.isPresent()) {
      store.renew(hash, clock.instant().plus(KEPT_SIGNED_IN));
    }
    return admin;
  }

  public void withdraw(String key) {
    store.delete(hashOf(key));
  }

  public void withdrawAllOf(UUID account) {
    store.deleteKeysOf(account);
  }

  // With the secret in the hash, a new secret ends every sign-in made under the old one. The random
  // key keeps the secret from being guessed from what is stored.
  private String hashOf(String key) {
    return KeyHash.of(key + ":" + secret);
  }
}

package de.friendsduel.storage;

import de.friendsduel.siteadmin.SiteAdmin;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface SiteAdminKeyStore {

  void add(String keyHash, SiteAdmin admin, Instant expiresAt);

  /** Who signed in with the key, unless the key has expired by now. */
  Optional<SiteAdmin> withKey(String keyHash, Instant now);

  void renew(String keyHash, Instant expiresAt);

  void delete(String keyHash);

  void deleteKeysOf(UUID account);

  void deleteExpired(Instant now);
}

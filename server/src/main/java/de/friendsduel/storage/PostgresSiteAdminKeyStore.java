package de.friendsduel.storage;

import de.friendsduel.siteadmin.SiteAdmin;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresSiteAdminKeyStore implements SiteAdminKeyStore {

  private final JdbcClient jdbc;

  PostgresSiteAdminKeyStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public void add(String keyHash, SiteAdmin admin, Instant expiresAt) {
    jdbc.sql("INSERT INTO site_admin_keys (key_hash, account_id, expires_at) VALUES (?, ?, ?)")
        .params(keyHash, admin.account(), Timestamp.from(expiresAt))
        .update();
  }

  @Override
  public Optional<SiteAdmin> withKey(String keyHash, Instant now) {
    return jdbc.sql(
            """
            SELECT account_id, username FROM site_admin_keys
            LEFT JOIN accounts ON accounts.id = account_id
            WHERE key_hash = ? AND expires_at > ?
            """)
        .params(keyHash, Timestamp.from(now))
        .query((row, number) ->
            new SiteAdmin(row.getObject("account_id", UUID.class), row.getString("username")))
        .optional();
  }

  @Override
  public void renew(String keyHash, Instant expiresAt) {
    jdbc.sql("UPDATE site_admin_keys SET expires_at = ? WHERE key_hash = ?")
        .params(Timestamp.from(expiresAt), keyHash)
        .update();
  }

  @Override
  public void delete(String keyHash) {
    jdbc.sql("DELETE FROM site_admin_keys WHERE key_hash = ?").param(keyHash).update();
  }

  @Override
  public void deleteKeysOf(UUID account) {
    jdbc.sql("DELETE FROM site_admin_keys WHERE account_id = ?").param(account).update();
  }

  @Override
  public void deleteExpired(Instant now) {
    jdbc.sql("DELETE FROM site_admin_keys WHERE expires_at <= ?")
        .param(Timestamp.from(now))
        .update();
  }
}

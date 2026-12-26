package de.friendsduel.storage;

import de.friendsduel.account.Account;
import de.friendsduel.account.AccountStore;
import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresAccountStore implements AccountStore {

  private static final String ACCOUNT_COLUMNS =
      "id, username, nickname, avatar::text, password_hash, registered_at, super_admin, blocked";
  private static final String SELECT_ACCOUNTS = "SELECT " + ACCOUNT_COLUMNS + " FROM accounts ";

  private final JdbcClient jdbc;
  private final JsonMapper json;

  PostgresAccountStore(JdbcClient jdbc, JsonMapper json) {
    this.jdbc = jdbc;
    this.json = json;
  }

  @Override
  public boolean addIfUsernameFree(Account account) {
    return jdbc.sql(
                """
                INSERT INTO accounts (id, username, nickname, password_hash, registered_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """)
            .params(
                account.id(),
                account.username(),
                account.nickname().value(),
                account.passwordHash(),
                Timestamp.from(account.registeredAt()))
            .update()
        == 1;
  }

  @Override
  public Optional<Account> withUsername(String username) {
    return jdbc.sql(SELECT_ACCOUNTS + "WHERE lower(username) = lower(?)")
        .param(username)
        .query(this::account)
        .optional();
  }

  @Override
  public List<Account> all() {
    return jdbc.sql(SELECT_ACCOUNTS + "ORDER BY lower(username)").query(this::account).list();
  }

  @Override
  public void saveProfile(Account account) {
    jdbc.sql("UPDATE accounts SET nickname = ?, avatar = CAST(? AS jsonb) WHERE id = ?")
        .params(account.nickname().value(), jsonOf(account.avatar()), account.id())
        .update();
  }

  @Override
  public Account saveAvatar(UUID accountId, Avatar avatar) {
    return jdbc.sql(
            "UPDATE accounts SET avatar = CAST(? AS jsonb) WHERE id = ? RETURNING "
                + ACCOUNT_COLUMNS)
        .params(jsonOf(avatar), accountId)
        .query(this::account)
        .single();
  }

  @Override
  public void savePassword(Account account) {
    jdbc.sql("UPDATE accounts SET password_hash = ? WHERE id = ?")
        .params(account.passwordHash(), account.id())
        .update();
  }

  @Override
  public void saveStanding(Account account) {
    jdbc.sql("UPDATE accounts SET super_admin = ?, blocked = ? WHERE id = ?")
        .params(account.superAdmin(), account.blocked(), account.id())
        .update();
  }

  @Override
  public boolean isSuperAdmin(UUID accountId) {
    return jdbc.sql(
            "SELECT EXISTS (SELECT 1 FROM accounts WHERE id = ? AND super_admin AND NOT blocked)")
        .param(accountId)
        .query(Boolean.class)
        .single();
  }

  @Override
  public int count() {
    return jdbc.sql("SELECT count(*) FROM accounts").query(Integer.class).single();
  }

  @Override
  public void delete(UUID accountId) {
    jdbc.sql("DELETE FROM accounts WHERE id = ?").param(accountId).update();
  }

  private @Nullable String jsonOf(@Nullable Avatar avatar) {
    return avatar == null ? null : json.writeValueAsString(avatar);
  }

  @Override
  public void addSignInKey(String signInKeyHash, UUID accountId, Instant expiresAt) {
    jdbc.sql(
            "INSERT INTO account_sessions (sign_in_key_hash, account_id, expires_at)"
                + " VALUES (?, ?, ?)")
        .params(signInKeyHash, accountId, Timestamp.from(expiresAt))
        .update();
  }

  @Override
  public void renewSignInKey(String signInKeyHash, Instant expiresAt) {
    jdbc.sql("UPDATE account_sessions SET expires_at = ? WHERE sign_in_key_hash = ?")
        .params(Timestamp.from(expiresAt), signInKeyHash)
        .update();
  }

  @Override
  public void deleteExpiredSignInKeys(Instant now) {
    jdbc.sql("DELETE FROM account_sessions WHERE expires_at <= ?")
        .param(Timestamp.from(now))
        .update();
  }

  @Override
  public Optional<Account> withSignInKey(String signInKeyHash, Instant now) {
    return jdbc.sql(
            SELECT_ACCOUNTS
                + "JOIN account_sessions ON account_sessions.account_id = accounts.id"
                + " WHERE sign_in_key_hash = ? AND expires_at > ?")
        .params(signInKeyHash, Timestamp.from(now))
        .query(this::account)
        .optional();
  }

  @Override
  public void deleteSignInKey(String signInKeyHash) {
    jdbc.sql("DELETE FROM account_sessions WHERE sign_in_key_hash = ?")
        .param(signInKeyHash)
        .update();
  }

  @Override
  public List<String> deleteSignInKeysOf(UUID accountId, @Nullable String keptSignInKeyHash) {
    return jdbc.sql(
            """
            DELETE FROM account_sessions
            WHERE account_id = ? AND sign_in_key_hash IS DISTINCT FROM ?
            RETURNING sign_in_key_hash
            """)
        .params(accountId, keptSignInKeyHash)
        .query(String.class)
        .list();
  }

  private Account account(ResultSet row, int number) throws SQLException {
    String avatar = row.getString("avatar");
    return new Account(
        row.getObject("id", UUID.class),
        row.getString("username"),
        new Nickname(row.getString("nickname")),
        avatar == null ? null : json.readValue(avatar, Avatar.class),
        row.getString("password_hash"),
        row.getTimestamp("registered_at").toInstant(),
        row.getBoolean("super_admin"),
        row.getBoolean("blocked"));
  }
}

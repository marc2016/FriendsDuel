package de.friendsduel.storage;

import de.friendsduel.account.Account;
import de.friendsduel.account.AccountStore;
import de.friendsduel.room.Nickname;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresAccountStore implements AccountStore {

  private static final String SELECT_ACCOUNTS =
      "SELECT id, username, nickname, password_hash, registered_at FROM accounts ";

  private final JdbcClient jdbc;

  PostgresAccountStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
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
        .query(PostgresAccountStore::account)
        .optional();
  }

  @Override
  public void addSignInKey(String signInKeyHash, UUID accountId) {
    jdbc.sql("INSERT INTO account_sessions (sign_in_key_hash, account_id) VALUES (?, ?)")
        .params(signInKeyHash, accountId)
        .update();
  }

  @Override
  public Optional<Account> withSignInKey(String signInKeyHash) {
    return jdbc.sql(
            SELECT_ACCOUNTS
                + "JOIN account_sessions ON account_sessions.account_id = accounts.id"
                + " WHERE sign_in_key_hash = ?")
        .param(signInKeyHash)
        .query(PostgresAccountStore::account)
        .optional();
  }

  @Override
  public void deleteSignInKey(String signInKeyHash) {
    jdbc.sql("DELETE FROM account_sessions WHERE sign_in_key_hash = ?")
        .param(signInKeyHash)
        .update();
  }

  private static Account account(ResultSet row, int number) throws SQLException {
    return new Account(
        row.getObject("id", UUID.class),
        row.getString("username"),
        new Nickname(row.getString("nickname")),
        row.getString("password_hash"),
        row.getTimestamp("registered_at").toInstant());
  }
}

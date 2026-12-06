package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.account.Account;
import de.friendsduel.room.Nickname;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresAccountStoreTest {

  private final PostgresAccountStore store =
      new PostgresAccountStore(JdbcClient.create(TestDatabase.createFresh().migratedDataSource()));

  @Test
  void anAddedAccountComesBackByItsUsernameInAnySpelling() {
    Account marc = account("Marc_L");

    store.addIfUsernameFree(marc);

    assertThat(store.withUsername("mARC_l")).contains(marc);
  }

  @Test
  void anAccountWithAUsernameTakenInAnotherSpellingIsNotAdded() {
    store.addIfUsernameFree(account("Marc_L"));

    boolean added = store.addIfUsernameFree(account("marc_l"));

    assertThat(added).isFalse();
    assertThat(store.withUsername("marc_l").orElseThrow().username()).isEqualTo("Marc_L");
  }

  @Test
  void theAccountOfASignInKeyComesBackByTheHashOfTheKey() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);

    store.addSignInKey("hash-of-the-key", marc.id());

    assertThat(store.withSignInKey("hash-of-the-key")).contains(marc);
  }

  @Test
  void aDeletedSignInKeyLeadsToNoAccount() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    store.addSignInKey("hash-of-the-key", marc.id());

    store.deleteSignInKey("hash-of-the-key");

    assertThat(store.withSignInKey("hash-of-the-key")).isEmpty();
  }

  private static Account account(String username) {
    return new Account(
        UUID.randomUUID(),
        username,
        new Nickname(username),
        "$2a$10$abcdefghijklmnopqrstuuSomeHashOfThePasswordxxxxxxxxxxx",
        Instant.parse("2026-12-06T20:00:00Z"));
  }
}

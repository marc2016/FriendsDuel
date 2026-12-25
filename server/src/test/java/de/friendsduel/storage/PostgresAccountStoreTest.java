package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.account.Account;
import de.friendsduel.room.Avatar;
import de.friendsduel.room.AvatarBuild;
import de.friendsduel.room.AvatarColour;
import de.friendsduel.room.AvatarExtra;
import de.friendsduel.room.AvatarHair;
import de.friendsduel.room.AvatarHairColour;
import de.friendsduel.room.AvatarSkin;
import de.friendsduel.room.AvatarTop;
import de.friendsduel.room.Nickname;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

class PostgresAccountStoreTest {

  private static final Instant NOW = Instant.parse("2026-12-06T20:00:00Z");

  private final JdbcClient jdbc =
      JdbcClient.create(TestDatabase.createFresh().migratedDataSource());
  private final PostgresAccountStore store =
      new PostgresAccountStore(jdbc, JsonMapper.builder().build());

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
  void theRoleSuperAdminHoldsUntilTheAccountLosesItOrIsBlockedOrGone() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    assertThat(store.isSuperAdmin(marc.id())).isFalse();

    store.saveStanding(marc.withStanding(true, false));
    assertThat(store.isSuperAdmin(marc.id())).isTrue();
    assertThat(store.withUsername("marc_l")).contains(marc.withStanding(true, false));

    store.saveStanding(marc.withStanding(true, true));
    assertThat(store.isSuperAdmin(marc.id())).isFalse();

    store.saveStanding(marc.withStanding(true, false));
    store.delete(marc.id());
    assertThat(store.isSuperAdmin(marc.id())).isFalse();
  }

  @Test
  void theAccountOfASignInKeyComesBackByTheHashOfTheKey() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);

    store.addSignInKey("hash-of-the-key", marc.id(), NOW.plusSeconds(1));

    assertThat(store.withSignInKey("hash-of-the-key", NOW)).contains(marc);
  }

  @Test
  void aDeletedSignInKeyLeadsToNoAccount() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    store.addSignInKey("hash-of-the-key", marc.id(), NOW.plusSeconds(1));

    store.deleteSignInKey("hash-of-the-key");

    assertThat(store.withSignInKey("hash-of-the-key", NOW)).isEmpty();
  }

  @Test
  void deletingTheSignInKeysOfAnAccountButOneKeepsThatOneAndTheKeysOfOtherAccounts() {
    Account marc = account("marc_l");
    Account anna = account("anna");
    store.addIfUsernameFree(marc);
    store.addIfUsernameFree(anna);
    store.addSignInKey("key-of-the-phone", marc.id(), NOW.plusSeconds(1));
    store.addSignInKey("key-of-the-laptop", marc.id(), NOW.plusSeconds(1));
    store.addSignInKey("key-of-anna", anna.id(), NOW.plusSeconds(1));

    List<String> deleted = store.deleteSignInKeysOf(marc.id(), "key-of-the-phone");

    assertThat(deleted).containsExactly("key-of-the-laptop");
    assertThat(store.withSignInKey("key-of-the-laptop", NOW)).isEmpty();
    assertThat(store.withSignInKey("key-of-the-phone", NOW)).contains(marc);
    assertThat(store.withSignInKey("key-of-anna", NOW)).contains(anna);
  }

  @Test
  void aDeletedAccountIsGoneWithItsSignInKeysAndItsUsernameIsFreeAgain() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    store.addSignInKey("key-of-the-phone", marc.id(), NOW.plusSeconds(1));

    store.delete(marc.id());

    assertThat(store.withUsername("marc_l")).isEmpty();
    assertThat(store.withSignInKey("key-of-the-phone", NOW)).isEmpty();
    assertThat(store.addIfUsernameFree(account("marc_l"))).isTrue();
  }

  @Test
  void aSavedProfileComesBackWithItsNicknameAndFigure() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    Avatar withCrown =
        new Avatar(
            AvatarBuild.MEDIUM,
            AvatarSkin.TAN,
            AvatarHair.CROWN,
            AvatarHairColour.BROWN,
            AvatarTop.HOODIE,
            AvatarColour.TEAL,
            List.of(AvatarExtra.BEARD));

    store.saveProfile(marc.withProfile(new Nickname("Marc"), withCrown));

    Account saved = store.withUsername("marc_l").orElseThrow();
    assertThat(saved.nickname()).isEqualTo(new Nickname("Marc"));
    assertThat(saved.avatar()).isEqualTo(withCrown);
  }

  @Test
  void aSavedFigureLeavesTheNicknameSavedInTheMeantimeAsItIs() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    store.saveProfile(marc.withProfile(new Nickname("Marc"), null));

    Account saved = store.saveAvatar(marc.id(), CROWN);

    assertThat(saved.nickname()).isEqualTo(new Nickname("Marc"));
    assertThat(saved.avatar()).isEqualTo(CROWN);
    assertThat(store.withUsername("marc_l")).contains(saved);
  }

  @Test
  void aProfileSavedWithoutAFigureStoresNoFigure() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);

    store.saveProfile(marc.withProfile(new Nickname("Marc"), null));

    assertThat(
            jdbc.sql("SELECT avatar IS NULL FROM accounts WHERE id = ?")
                .param(marc.id())
                .query(Boolean.class)
                .single())
        .isTrue();
  }

  private static final Avatar CROWN =
      new Avatar(
          AvatarBuild.MEDIUM,
          AvatarSkin.TAN,
          AvatarHair.CROWN,
          AvatarHairColour.BROWN,
          AvatarTop.HOODIE,
          AvatarColour.TEAL,
          List.of(AvatarExtra.BEARD));

  private static Account account(String username) {
    return new Account(
        UUID.randomUUID(),
        username,
        new Nickname(username),
        null,
        "$2a$10$abcdefghijklmnopqrstuuSomeHashOfThePasswordxxxxxxxxxxx",
        Instant.parse("2026-12-06T20:00:00Z"),
        false,
        false);
  }

  @Test
  void anExpiredSignInKeySignsInNobodyUnlessItWasRenewed() {
    Account marc = account("marc_l");
    store.addIfUsernameFree(marc);
    store.addSignInKey("expired", marc.id(), NOW);
    store.addSignInKey("renewed", marc.id(), NOW);
    store.renewSignInKey("renewed", NOW.plusSeconds(1));

    assertThat(store.withSignInKey("expired", NOW)).isEmpty();
    assertThat(store.withSignInKey("renewed", NOW)).contains(marc);
    store.deleteExpiredSignInKeys(NOW);
    assertThat(store.deleteSignInKeysOf(marc.id(), null)).containsExactly("renewed");
  }
}

package de.friendsduel.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class AccountsTest {

  private static final String ORIGIN = "203.0.113.1";

  private static final Avatar ANY_AVATAR = Avatar.fallbackFor(new Nickname("Anna"));

  private final InMemoryAccountStore store = new InMemoryAccountStore();
  private final ArtificialTime time = new ArtificialTime();
  private final Accounts accounts =
      new Accounts(store, new AccountSignInGuard(time), new BCryptPasswordEncoder(4), time);

  @Test
  void aRegisteredAccountIsAdded() {
    Account marc = accounts.register("marc_l", "geheim12");

    assertThat(store.withUsername("marc_l")).contains(marc);
  }

  @Test
  void aUsernameTakenInAnotherSpellingIsRejectedWithoutANewAccount() {
    Account marc = accounts.register("Marc_L", "geheim12");

    assertThatThrownBy(() -> accounts.register("marc_l", "anderes1"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieser Benutzername ist schon vergeben.");
    assertThat(store.withUsername("marc_l")).contains(marc);
  }

  @Test
  void aTakenUsernameWithASpaceAtTheEndIsRejectedWithoutANewAccount() {
    Account tester = accounts.register("tester1", "geheim12");

    assertThatThrownBy(() -> accounts.register("tester1 ", "anderes1"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieser Benutzername ist schon vergeben.");
    assertThat(store.all()).containsExactly(tester);
  }

  @Test
  void aRegisteredUsernameWithSpacesAroundItIsAddedWithoutThem() {
    Account tester = accounts.register(" tester1 ", "geheim12");

    assertThat(store.withUsername("tester1")).contains(tester);
    assertThat(tester.username()).isEqualTo("tester1");
    assertThat(tester.nickname()).isEqualTo(new Nickname("tester1"));
  }

  @Test
  void theRightPasswordSignsInWithTheUsernameInAnySpelling() {
    Account marc = accounts.register("marc_l", "geheim12");

    assertThat(accounts.signIn(ORIGIN, "MARC_L", "geheim12")).isEqualTo(marc);
  }

  @Test
  void aUsernameWithASpaceAtTheEndSignsInToTheAccountWithoutIt() {
    Account tester = accounts.register("tester1", "geheim12");

    assertThat(accounts.signIn(ORIGIN, "tester1 ", "geheim12")).isEqualTo(tester);
  }

  @Test
  void aUsernameWithASpaceAtTheStartSignsInToTheAccountWithoutIt() {
    Account tester = accounts.register("tester1", "geheim12");

    assertThat(accounts.signIn(ORIGIN, " tester1", "geheim12")).isEqualTo(tester);
  }

  @Test
  void aUsernameWithSpacesAroundItDoesNotCountAsAFailedSignIn() {
    var failedSignIns = new AtomicInteger();
    AccountSignInGuard countingFailures =
        new AccountSignInGuard(time) {
          @Override
          void failed(String origin) {
            failedSignIns.incrementAndGet();
            super.failed(origin);
          }
        };
    var accountsCountingFailures =
        new Accounts(store, countingFailures, new BCryptPasswordEncoder(4), time);
    accountsCountingFailures.register("tester1", "geheim12");

    accountsCountingFailures.signIn(ORIGIN, " tester1 ", "geheim12");

    assertThat(failedSignIns).hasValue(0);
  }

  @Test
  void aWrongPasswordIsRejected() {
    accounts.register("marc_l", "geheim12");

    assertThatThrownBy(() -> accounts.signIn(ORIGIN, "marc_l", "falsch12"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Benutzername oder Passwort stimmt nicht.");
  }

  @Test
  void aPasswordWithASpaceAtTheEndIsRejectedBecauseThePasswordIsCheckedAsEntered() {
    accounts.register("tester1", "geheim12");

    assertThatThrownBy(() -> accounts.signIn(ORIGIN, "tester1", "geheim12 "))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Benutzername oder Passwort stimmt nicht.");
  }

  @Test
  void anUnknownUsernameIsRejectedWithTheSameMessageAsAWrongPassword() {
    assertThatThrownBy(() -> accounts.signIn(ORIGIN, "niemand", "irgendwas"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Benutzername oder Passwort stimmt nicht.");
  }

  @Test
  void aMissingPasswordIsAWrongOne() {
    accounts.register("marc_l", "geheim12");

    assertThatThrownBy(() -> accounts.signIn(ORIGIN, "marc_l", null))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Benutzername oder Passwort stimmt nicht.");
  }

  @Test
  void savingTheProfileWithANewNicknameKeepsTheUsernameForSigningIn() {
    Account marc = accounts.register("marc_l", "geheim12");

    accounts.saveProfile(marc, "Marc", ANY_AVATAR);

    Account saved = store.withUsername("marc_l").orElseThrow();
    assertThat(saved.nickname()).isEqualTo(new Nickname("Marc"));
    assertThat(saved.username()).isEqualTo("marc_l");
  }

  @Test
  void anUnknownUsernameTakesAsLongAsAWrongPasswordBecauseAPasswordIsCheckedAllTheSame() {
    var checks = new AtomicInteger();
    var bcrypt = new BCryptPasswordEncoder(4);
    PasswordEncoder countingChecks =
        new PasswordEncoder() {
          @Override
          public String encode(CharSequence password) {
            return bcrypt.encode(password);
          }

          @Override
          public boolean matches(CharSequence password, String hash) {
            checks.incrementAndGet();
            return bcrypt.matches(password, hash);
          }
        };
    var accountsCountingChecks =
        new Accounts(store, new AccountSignInGuard(time), countingChecks, time);

    assertThatThrownBy(() -> accountsCountingChecks.signIn(ORIGIN, "niemand", "irgendwas"))
        .isInstanceOf(RejectionException.class);
    assertThat(checks).hasValue(1);
  }

  @Test
  void resettingThePasswordOfAnUnknownUsernameIsRejected() {
    assertThatThrownBy(() -> accounts.resetPassword("niemand", "neues-pw9"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Konto gibt es nicht.");
  }
}

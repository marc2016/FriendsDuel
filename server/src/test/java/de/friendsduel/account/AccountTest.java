package de.friendsduel.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class AccountTest {

  private static final PasswordEncoder ENCODER = new BCryptPasswordEncoder(4);
  private static final Instant NOW = Instant.parse("2026-12-06T20:00:00Z");

  @Test
  void aNewAccountHasItsUsernameAsNickname() {
    Account account = Account.registered("marc_l", "geheim12", ENCODER, NOW);

    assertThat(account.username()).isEqualTo("marc_l");
    assertThat(account.nickname()).isEqualTo(new Nickname("marc_l"));
    assertThat(account.registeredAt()).isEqualTo(NOW);
  }

  @Test
  void aNewAccountLeavesOutTheSpacesAroundItsUsername() {
    Account account = Account.registered(" tester1 ", "geheim12", ENCODER, NOW);

    assertThat(account.username()).isEqualTo("tester1");
    assertThat(account.nickname()).isEqualTo(new Nickname("tester1"));
  }

  @Test
  void aNewAccountKeepsOnlyAHashOfItsPasswordThatTheRightPasswordMatches() {
    Account account = Account.registered("marc_l", "geheim12", ENCODER, NOW);

    assertThat(account.passwordHash()).doesNotContain("geheim12");
    assertThat(ENCODER.matches("geheim12", account.passwordHash())).isTrue();
  }

  @ParameterizedTest
  @ValueSource(strings = {"ma", "marc_lorenz_aus_koeln", "marc l", "jörg", " ab "})
  void aUsernameOutsideTheRulesIsRejectedWithTheRules(String username) {
    assertThatThrownBy(() -> Account.registered(username, "geheim12", ENCODER, NOW))
        .isInstanceOf(RejectionException.class)
        .hasMessage(
            "Der Benutzername muss 3 bis 20 Zeichen lang sein und darf nur Buchstaben von A bis Z,"
                + " Ziffern, - und _ enthalten.");
  }

  @Test
  void aPasswordWithSevenCharactersIsRejectedBecauseItNeedsAtLeastEight() {
    assertThatThrownBy(() -> Account.registered("marc_l", "geheim1", ENCODER, NOW))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Passwort muss mindestens 8 Zeichen lang sein.");
  }

  @Test
  void aPasswordLongerThanBcryptCanTellApartIsRejected() {
    assertThatThrownBy(() -> Account.registered("marc_l", "ä".repeat(37), ENCODER, NOW))
        .isInstanceOf(RejectionException.class)
        .hasMessage(
            "Das Passwort ist zu lang: höchstens 72 Bytes, Umlaute und Sonderzeichen zählen mehrfach.");
  }
}

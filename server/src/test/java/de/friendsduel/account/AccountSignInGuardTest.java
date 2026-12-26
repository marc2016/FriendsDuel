package de.friendsduel.account;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.RejectionException;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class AccountSignInGuardTest {

  private static final String ORIGIN = "203.0.113.1";
  private static final String USERNAME = "marc_l";

  private final ArtificialTime time = new ArtificialTime();
  private final AccountSignInGuard guard = new AccountSignInGuard(time);

  @Test
  void fiveFailedSignInsInARowLockTheOrigin() {
    failTimes(5);

    assertThatThrownBy(() -> guard.attempt(ORIGIN, "anna"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.");
  }

  @Test
  void aSuccessfulSignInStartsTheCountAfresh() {
    failTimes(4);
    guard.attempt(ORIGIN, USERNAME);
    guard.succeeded(ORIGIN, USERNAME);
    failTimes(4);

    assertThatCode(() -> guard.attempt(ORIGIN, USERNAME)).doesNotThrowAnyException();
  }

  @Test
  void theLockIsOverAfterFiveMinutes() {
    failTimes(5);

    time.advanceBy(Duration.ofMinutes(5));

    assertThatCode(() -> guard.attempt(ORIGIN, USERNAME)).doesNotThrowAnyException();
  }

  @Test
  void anotherOriginStaysUnaffected() {
    failTimes(5);

    assertThatCode(() -> guard.attempt("203.0.113.2", USERNAME)).doesNotThrowAnyException();
  }

  @Test
  void failuresFromManyOriginsMakeTheUsernameWaitForAGrowingWhile() {
    failFromTenOrigins();

    expectWaitOf("MARC_L", "30 Sekunden");
    time.advanceBy(Duration.ofSeconds(30));
    guard.attempt("203.0.113.50", USERNAME);
    expectWaitOf(USERNAME, "einer Minute");
  }

  @Test
  void theWaitOfAUsernameLeavesOtherUsernamesAlone() {
    failFromTenOrigins();

    assertThatCode(() -> guard.attempt("203.0.113.50", "anna")).doesNotThrowAnyException();
  }

  @Test
  void tryingDuringTheWaitOfTheUsernameDoesNotLockTheOriginOfTheOwner() {
    failFromTenOrigins();
    for (int attempt = 0; attempt < 5; attempt++) {
      expectWaitOf(USERNAME, "30 Sekunden");
    }

    time.advanceBy(Duration.ofSeconds(30));

    assertThatCode(() -> guard.attempt("203.0.113.50", USERNAME)).doesNotThrowAnyException();
  }

  @Test
  void confirmingWithAWrongPasswordCountsForTheUsernameToo() {
    for (int attempt = 0; attempt < 10; attempt++) {
      guard.attemptToConfirm(USERNAME);
    }

    assertThatThrownBy(() -> guard.attemptToConfirm(USERNAME))
        .isInstanceOf(RejectionException.class);
  }

  private void failTimes(int attempts) {
    for (int attempt = 0; attempt < attempts; attempt++) {
      guard.attempt(ORIGIN, USERNAME);
    }
  }

  private void failFromTenOrigins() {
    for (int origin = 0; origin < 10; origin++) {
      guard.attempt("198.51.100." + origin, USERNAME);
    }
  }

  private void expectWaitOf(String username, String wait) {
    assertThatThrownBy(() -> guard.attempt("203.0.113.50", username))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zu viele Fehlversuche. Versuche es in %s noch einmal.".formatted(wait));
  }
}

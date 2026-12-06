package de.friendsduel.account;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.RejectionException;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class AccountSignInGuardTest {

  private static final String ORIGIN = "203.0.113.1";

  private final ArtificialTime time = new ArtificialTime();
  private final AccountSignInGuard guard = new AccountSignInGuard(time);

  @Test
  void fiveFailedSignInsInARowLockTheOrigin() {
    failTimes(5);

    assertThatThrownBy(() -> guard.requireNotLocked(ORIGIN))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.");
  }

  @Test
  void aSuccessfulSignInStartsTheCountAfresh() {
    failTimes(4);
    guard.succeeded(ORIGIN);
    failTimes(4);

    assertThatCode(() -> guard.requireNotLocked(ORIGIN)).doesNotThrowAnyException();
  }

  @Test
  void theLockIsOverAfterFiveMinutes() {
    failTimes(5);

    time.advanceBy(Duration.ofMinutes(5));

    assertThatCode(() -> guard.requireNotLocked(ORIGIN)).doesNotThrowAnyException();
  }

  @Test
  void anotherOriginStaysUnaffected() {
    failTimes(5);

    assertThatCode(() -> guard.requireNotLocked("203.0.113.2")).doesNotThrowAnyException();
  }

  private void failTimes(int attempts) {
    for (int attempt = 0; attempt < attempts; attempt++) {
      guard.requireNotLocked(ORIGIN);
      guard.failed(ORIGIN);
    }
  }
}

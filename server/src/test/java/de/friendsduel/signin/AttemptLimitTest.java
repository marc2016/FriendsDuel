package de.friendsduel.signin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.RejectionException;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class AttemptLimitTest {

  private static final String KEY = "203.0.113.1";
  private static final String SUBJECT = "marc_l";

  private final ArtificialTime time = new ArtificialTime();
  private final AttemptLimit limit =
      new AttemptLimit(
          time,
          new AttemptLimit.Rule(
              3, Duration.ofSeconds(30), Duration.ofMinutes(2), Duration.ofHours(1)));

  @Test
  void theWaitDoublesWithEachFurtherAttemptUpToTheLongest() {
    attemptTimes(3);
    expectWait("30 Sekunden");
    time.advanceBy(Duration.ofSeconds(30));
    attemptTimes(1);
    expectWait("einer Minute");
    time.advanceBy(Duration.ofMinutes(1));
    attemptTimes(1);
    expectWait("2 Minuten");
    time.advanceBy(Duration.ofMinutes(2));
    attemptTimes(1);
    expectWait("2 Minuten");
  }

  @Test
  void theMessageNamesTheTimeThatIsLeft() {
    attemptTimes(3);

    time.advanceBy(Duration.ofSeconds(29));

    expectWait("einer Sekunde");
  }

  @Test
  void anAttemptDuringTheWaitDoesNotProlongIt() {
    attemptTimes(3);
    assertThatThrownBy(() -> limit.attempt(KEY, SUBJECT)).isInstanceOf(RejectionException.class);

    time.advanceBy(Duration.ofSeconds(30));

    assertThatCode(() -> limit.requireNoWait(KEY)).doesNotThrowAnyException();
  }

  @Test
  void beingRightAboutOneSubjectDoesNotForgiveTheAttemptsAtOthers() {
    limit.attempt(KEY, "anna");
    limit.attempt(KEY, "ben");
    limit.attempt(KEY, SUBJECT);
    limit.succeeded(KEY, SUBJECT);
    assertThatCode(() -> limit.requireNoWait(KEY)).doesNotThrowAnyException();

    limit.attempt(KEY, "cleo");

    expectWait("30 Sekunden");
  }

  @Test
  void oldAttemptsAreForgottenEvenBelowTheLimit() {
    attemptTimes(2);
    time.advanceBy(Duration.ofHours(1));

    limit.requireNoWait("203.0.113.2");

    assertThat(limit.rememberedKeys()).isZero();
  }

  @Test
  void madeUpKeysPushOutTheOldestInsteadOfFillingTheMemory() {
    for (int key = 0; key < 10_050; key++) {
      limit.attempt("key " + key, SUBJECT);
    }

    assertThat(limit.rememberedKeys()).isEqualTo(10_000);
  }

  private void attemptTimes(int attempts) {
    for (int attempt = 0; attempt < attempts; attempt++) {
      limit.attempt(KEY, SUBJECT);
    }
  }

  private void expectWait(String wait) {
    assertThatThrownBy(() -> limit.requireNoWait(KEY))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zu viele Fehlversuche. Versuche es in %s noch einmal.".formatted(wait));
  }
}

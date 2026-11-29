package de.friendsduel.siteadmin;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class SiteAdminSignInTest {

  private static final String SECRET = "geheim";
  private static final String ORIGIN = "203.0.113.1";

  private final Clock clock = mock(Clock.class);
  private final SiteAdminSignIn signIn = new SiteAdminSignIn(SECRET, clock);
  private Instant now = Instant.parse("2026-11-28T20:00:00Z");

  @BeforeEach
  void letTheClockTellNow() {
    when(clock.instant()).thenAnswer(invocation -> now);
  }

  @Test
  void onlyWrongSecretsInARowLockTheOrigin() {
    failTimes(4);
    signIn.signIn(ORIGIN, SECRET);
    failTimes(1);

    assertThatCode(() -> signIn.signIn(ORIGIN, SECRET)).doesNotThrowAnyException();
  }

  @Test
  void onceALockIsOverWrongSecretsAreCountedAfresh() {
    failTimes(5);
    now = now.plus(Duration.ofMinutes(5));
    failTimes(1);

    assertThatCode(() -> signIn.signIn(ORIGIN, SECRET)).doesNotThrowAnyException();
  }

  @Test
  void aMissingSecretIsAWrongOne() {
    assertThatThrownBy(() -> signIn.signIn(ORIGIN, null)).hasMessage("Das Geheimnis stimmt nicht.");
  }

  private void failTimes(int attempts) {
    for (int attempt = 0; attempt < attempts; attempt++) {
      assertThatThrownBy(() -> signIn.signIn(ORIGIN, "falsch"))
          .hasMessage("Das Geheimnis stimmt nicht.");
    }
  }
}

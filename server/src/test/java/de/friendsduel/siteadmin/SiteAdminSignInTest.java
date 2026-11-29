package de.friendsduel.siteadmin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class SiteAdminSignInTest {

  private static final String SECRET = "geheim";
  private static final String ORIGIN = "203.0.113.1";

  private final ArtificialTime time = new ArtificialTime();
  private final SiteAdminSignIn signIn = new SiteAdminSignIn(SECRET, time);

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
    time.advanceBy(Duration.ofMinutes(5));
    failTimes(1);

    assertThatCode(() -> signIn.signIn(ORIGIN, SECRET)).doesNotThrowAnyException();
  }

  @Test
  void aMissingSecretIsAWrongOne() {
    assertThatThrownBy(() -> signIn.signIn(ORIGIN, null)).hasMessage("Das Geheimnis stimmt nicht.");
  }

  @Test
  void forgetsAnOriginOnceItsLockIsOver() {
    failTimes(5);
    time.advanceBy(Duration.ofMinutes(5));

    signIn.signIn("203.0.113.2", SECRET);

    assertThat(signIn.rememberedOrigins()).isZero();
  }

  private void failTimes(int attempts) {
    for (int attempt = 0; attempt < attempts; attempt++) {
      assertThatThrownBy(() -> signIn.signIn(ORIGIN, "falsch"))
          .hasMessage("Das Geheimnis stimmt nicht.");
    }
  }
}

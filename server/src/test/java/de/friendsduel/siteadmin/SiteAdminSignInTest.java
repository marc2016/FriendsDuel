package de.friendsduel.siteadmin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class SiteAdminSignInTest {

  private static final String SECRET = "ein-langes-geheimnis";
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
  void aShortSecretIsWarnedAboutAtTheStartWithoutShowingIt(CapturedOutput output) {
    new SiteAdminSignIn("kurz-xyz", time);

    assertThat(output).contains("FRIENDSDUEL_SITE_ADMIN_SECRET").doesNotContain("kurz-xyz");
  }

  @Test
  void aLongSecretOrNoneIsNotWarnedAbout(CapturedOutput output) {
    new SiteAdminSignIn(SECRET, time);
    new SiteAdminSignIn("", time);

    assertThat(output).doesNotContain("FRIENDSDUEL_SITE_ADMIN_SECRET");
  }

  private void failTimes(int attempts) {
    for (int attempt = 0; attempt < attempts; attempt++) {
      assertThatThrownBy(() -> signIn.signIn(ORIGIN, "falsch"))
          .hasMessage("Das Geheimnis stimmt nicht.");
    }
  }
}

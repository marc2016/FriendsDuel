package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.AccountStore;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without accounts, so that each can use the usernames it names.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.site-admin.secret=" + AccountAcceptanceTest.SITE_ADMIN_SECRET)
class AccountAcceptanceTest {

  static final String SITE_ADMIN_SECRET = "Sesam öffne dich";

  @LocalServerPort private int port;
  @Autowired private AccountStore accounts;
  @Autowired private ArtificialTime time;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void aVisitorWhoRegistersAFreeUsernameHasAnAccountIsSignedInAndHasTheUsernameAsNickname()
      throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.register("marc_l", "geheim12");

      assertThat(accounts.withUsername("marc_l")).isPresent();
      assertThat(reply.get("type").asString()).isEqualTo("signedIn");
      assertThat(reply.get("signInKey").asString()).isNotBlank();
      assertThat(reply.get("username").asString()).isEqualTo("marc_l");
      assertThat(reply.get("nickname").asString()).isEqualTo("marc_l");
    }
  }

  @Test
  void registeringAUsernameTakenInAnotherSpellingIsRejectedAsTakenWithoutANewAccount()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      marc.register("Marc_L", "geheim12");

      JsonNode reply = visitor.register("marc_l", "anderes1");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Dieser Benutzername ist schon vergeben.");
      assertThat(accounts.withUsername("marc_l").orElseThrow().username()).isEqualTo("Marc_L");
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"ma", "marc_lorenz_aus_koeln", "marc l", "jörg"})
  void registeringAUsernameOutsideTheRulesIsRejectedWithTheRules(String username) throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.register(username, "geheim12");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo(
              "Der Benutzername muss 3 bis 20 Zeichen lang sein und darf nur Buchstaben von A bis"
                  + " Z, Ziffern, - und _ enthalten.");
    }
  }

  @Test
  void registeringWithAPasswordOfSevenCharactersIsRejectedBecauseItNeedsAtLeastEight()
      throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.register("marc_l", "geheim1");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Das Passwort muss mindestens 8 Zeichen lang sein.");
    }
  }

  @Test
  void theRightPasswordWithTheUsernameInCapitalsSignsInAsTheAccount() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");

      JsonNode reply = someone.signIn("MARC_L", "geheim12");

      assertThat(reply.get("type").asString()).isEqualTo("signedIn");
      assertThat(reply.get("username").asString()).isEqualTo("marc_l");
      assertThat(reply.get("signInKey").asString()).isNotBlank();
    }
  }

  @Test
  void aWrongPasswordIsRejectedWithoutTellingWhetherTheUsernameExists() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");

      JsonNode reply = someone.signIn("marc_l", "falsch12");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Benutzername oder Passwort stimmt nicht.");
    }
  }

  @Test
  void anUnknownUsernameIsRejectedWithTheSameMessageAsAWrongPassword() throws Exception {
    try (var someone = BrowserConnection.open(port)) {
      JsonNode reply = someone.signIn("niemand", "irgendwas");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Benutzername oder Passwort stimmt nicht.");
    }
  }

  @Test
  void aPlayerWhoClosesTheBrowserAndOpensThePageLaterIsStillSignedIn() throws Exception {
    String signInKey;
    try (var phone = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");
      signInKey = phone.signIn("marc_l", "geheim12").get("signInKey").asString();
    }

    time.advanceBy(Duration.ofDays(3));

    try (var phoneDaysLater = BrowserConnection.open(port)) {
      JsonNode reply = phoneDaysLater.resumeAccount(signInKey);

      assertThat(reply.get("type").asString()).isEqualTo("signedIn");
      assertThat(reply.get("username").asString()).isEqualTo("marc_l");
      assertThat(reply.get("signInKey").isNull()).isTrue();
    }
  }

  @Test
  void signingOutInOneTabSignsOutEveryOtherConnectionUsingTheSameKey() throws Exception {
    String signInKey;
    try (var phone = BrowserConnection.open(port);
        var firstTab = BrowserConnection.open(port);
        var secondTab = BrowserConnection.open(port)) {
      signInKey = phone.register("marc_l", "geheim12").get("signInKey").asString();
      firstTab.resumeAccount(signInKey);
      secondTab.resumeAccount(signInKey);

      assertThat(firstTab.signOut().get("type").asString()).isEqualTo("signedOut");

      assertThat(secondTab.nextMessage().get("type").asString()).isEqualTo("signedOut");
      assertThat(phone.nextMessage().get("type").asString()).isEqualTo("signedOut");
      assertThat(secondTab.signOut().get("type").asString()).isEqualTo("signedOut");
      phone.expectNoFurtherMessage();
      firstTab.expectNoFurtherMessage();
    }
    try (var reopened = BrowserConnection.open(port)) {
      assertThat(reopened.resumeAccount(signInKey).get("type").asString()).isEqualTo("signedOut");
    }
  }

  @Test
  void signingInAgainInOneTabSignsOutTheOtherConnectionsUsingItsEarlierKey() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var secondTab = BrowserConnection.open(port)) {
      String earlierKey = phone.register("marc_l", "geheim12").get("signInKey").asString();
      secondTab.resumeAccount(earlierKey);

      assertThat(phone.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");

      assertThat(secondTab.nextMessage().get("type").asString()).isEqualTo("signedOut");
    }
  }

  @Test
  void anUnknownSignInKeyIsAnsweredWithSignedOut() throws Exception {
    try (var phone = BrowserConnection.open(port)) {
      JsonNode reply = phone.resumeAccount("unknown-key");

      assertThat(reply.get("type").asString()).isEqualTo("signedOut");
    }
  }

  @Test
  void aPlayerWhoSignsOutIsNoLongerSignedInOnThatPhone() throws Exception {
    String signInKey;
    try (var phone = BrowserConnection.open(port)) {
      signInKey = phone.register("marc_l", "geheim12").get("signInKey").asString();

      JsonNode reply = phone.signOut();

      assertThat(reply.get("type").asString()).isEqualTo("signedOut");
    }
    try (var phoneReopened = BrowserConnection.open(port)) {
      assertThat(phoneReopened.resumeAccount(signInKey).get("type").asString())
          .isEqualTo("signedOut");
    }
  }

  @Test
  void afterFiveWrongSignInsFromTheSameOriginTheRightOneFromThereIsRejectedWithinFiveMinutes()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var attacker = BrowserConnection.openForwardedFrom("203.0.113.4", port)) {
      marc.register("marc_l", "geheim12");
      failFiveTimes(attacker);

      JsonNode reply = attacker.signIn("marc_l", "geheim12");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.");
    }
  }

  @Test
  void whileOneOriginIsLockedTheRightSignInFromADeviceWithAnotherAddressSucceeds()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var locked = BrowserConnection.openForwardedFrom("203.0.113.5", port);
        var other = BrowserConnection.openForwardedFrom("203.0.113.6", port)) {
      marc.register("marc_l", "geheim12");
      failFiveTimes(locked);

      JsonNode reply = other.signIn("marc_l", "geheim12");

      assertThat(reply.get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void fiveMinutesAfterTheLockTheRightSignInFromTheLockedOriginSucceeds() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var visitor = BrowserConnection.openForwardedFrom("203.0.113.8", port)) {
      marc.register("marc_l", "geheim12");
      failFiveTimes(visitor);

      time.advanceBy(Duration.ofMinutes(5));

      assertThat(visitor.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void wrongSignInsToAccountsDoNotLockTheSignInOfTheSiteAdmin() throws Exception {
    try (var visitor = BrowserConnection.openForwardedFrom("203.0.113.9", port)) {
      failFiveTimes(visitor);

      JsonNode reply = visitor.signInAsSiteAdmin(SITE_ADMIN_SECRET);

      assertThat(reply.get("type").asString()).isEqualTo("roomOverview");
    }
  }

  @Test
  void wrongSecretsOfTheSiteAdminDoNotLockTheSignInToAccounts() throws Exception {
    try (var marc = BrowserConnection.open(port);
        var visitor = BrowserConnection.openForwardedFrom("203.0.113.10", port)) {
      marc.register("marc_l", "geheim12");
      for (int attempt = 0; attempt < 5; attempt++) {
        visitor.signInAsSiteAdmin("Sesam schließe dich");
      }

      assertThat(visitor.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void neitherThePasswordNorAnythingDerivedFromItIsKeptReadableOrSentByTheServer()
      throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      marc.signIn("marc_l", "geheim12");
      marc.signOut();

      String passwordHash = accounts.withUsername("marc_l").orElseThrow().passwordHash();
      assertThat(passwordHash).doesNotContain("geheim12").startsWith("$2a$10$");
      assertThat(String.join("", marc.everythingReceived()))
          .doesNotContain("geheim12")
          .doesNotContain(passwordHash)
          .doesNotContain(passwordHash.substring(7));
    }
  }

  private static void failFiveTimes(BrowserConnection device) throws Exception {
    for (int attempt = 0; attempt < 5; attempt++) {
      device.signIn("marc_l", "falsch12");
    }
  }
}

package de.friendsduel;

import static de.friendsduel.WonEvenings.playedEvenings;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.AccountStore;
import de.friendsduel.stats.EveningStore;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without accounts, so that each can use the usernames it names.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class OwnAccountAcceptanceTest {

  @LocalServerPort private int port;
  @Autowired private AccountStore accounts;
  @Autowired private EveningStore evenings;

  @Test
  void
      aPlayerWhoChangesThePasswordOnThePhoneSignsInWithTheNewOneStaysSignedInThereButNotOnTheLaptop()
          throws Exception {
    try (var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port);
        var later = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");
      laptop.signIn("marc_l", "geheim12");

      phone.changePassword("geheim12", "neues-pw10");

      assertThat(later.signIn("marc_l", "neues-pw10").get("type").asString()).isEqualTo("signedIn");
      assertThat(phone.showProfileWaitingForIt().get("username").asString()).isEqualTo("marc_l");
      assertThat(laptop.nextMessage().get("type").asString()).isEqualTo("signedOut");
      assertThat(laptop.showProfile().get("type").asString()).isEqualTo("rejected");
    }
  }

  @Test
  void aWrongCurrentPasswordIsRejectedAndTheCurrentPasswordStaysValid() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var later = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");

      JsonNode reply = phone.changePassword("falsch12", "neues-pw10");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das bisherige Passwort stimmt nicht.");
      assertThat(later.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void aNewPasswordOfSevenCharactersIsRejectedBecauseItNeedsAtLeastEight() throws Exception {
    try (var phone = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");

      JsonNode reply = phone.changePassword("geheim12", "neues-7");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Das Passwort muss mindestens 8 Zeichen lang sein.");
    }
  }

  @Test
  void marcLWhoDeletesTheAccountWithThePasswordIsGoneFromSignInAndLeaderboardAndTheUsernameIsFree()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port);
        var newVisitor = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      anna.register("anna", "geheim12");
      playedEvenings(accounts, evenings, "marc_l", 3);
      playedEvenings(accounts, evenings, "anna", 1);

      JsonNode reply = marc.deleteOwnAccount("geheim12");

      assertThat(reply.get("type").asString()).isEqualTo("signedOut");
      assertThat(accounts.withUsername("marc_l")).isEmpty();
      assertThat(someone.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("rejected");
      assertThat(
              anna.showLeaderboard()
                  .get("entries")
                  .valueStream()
                  .map(entry -> entry.get("nickname").asString()))
          .containsExactly("anna");
      assertThat(newVisitor.register("marc_l", "anderes1").get("type").asString())
          .isEqualTo("signedIn");
      assertThat(newVisitor.showProfile().get("played").asInt()).isZero();
    }
  }

  @Test
  void deletingWithAWrongPasswordIsRejectedAndTheAccountStaysWithEverything() throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", ProfileAcceptanceTest.CROWN);
      playedEvenings(accounts, evenings, "marc_l", 3);

      JsonNode reply = marc.deleteOwnAccount("falsch12");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das Passwort stimmt nicht.");
      JsonNode profile = marc.showProfile();
      assertThat(profile.get("nickname").asString()).isEqualTo("Marc");
      assertThat(profile.at("/avatar/hair").asString()).isEqualTo("CROWN");
      assertThat(profile.get("played").asInt()).isEqualTo(3);
    }
  }
}

package de.friendsduel;

import static de.friendsduel.WonEvenings.playedEvenings;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.AccountStore;
import de.friendsduel.room.Player;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.stats.EveningStore;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without accounts, so that each can use the usernames it names.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + SiteAdminAccountsAcceptanceTest.SECRET,
      "friendsduel.test-round.enabled=true"
    })
class SiteAdminAccountsAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
  @Autowired private AccountStore accounts;
  @Autowired private EveningStore evenings;
  @Autowired private JdbcClient jdbc;
  @Autowired private RoomRegistry rooms;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void withTheAccountsMarcLAndAnnaTheSiteAdminSeesBothWithNicknameRegistrationAndEvenings()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      marc.saveProfile("Marc", ProfileAcceptanceTest.CROWN);
      anna.register("anna", "geheim12");
      playedEvenings(accounts, evenings, "marc_l", 3);
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode overview = siteAdmin.showAccounts();

      assertThat(overview.get("type").asString()).isEqualTo("accountOverview");
      assertThat(
              overview
                  .get("accounts")
                  .valueStream()
                  .map(account ->
                      account.get("username").asString()
                          + " "
                          + account.get("nickname").asString()
                          + " "
                          + account.get("registeredAt").asLong()
                          + " "
                          + account.get("evenings").asInt()))
          .containsExactly(
              "anna anna " + time.instant().toEpochMilli() + " 0",
              "marc_l Marc " + time.instant().toEpochMilli() + " 3");
    }
  }

  @Test
  void withoutAnyAccountTheSiteAdminSeesAnEmptyListOfAccounts() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode overview = siteAdmin.showAccounts();

      assertThat(overview.get("type").asString()).isEqualTo("accountOverview");
      assertThat(overview.get("accounts").isEmpty()).isTrue();
    }
  }

  @Test
  void afterTheSiteAdminSetsANewPasswordMarcLSignsInWithItButNotTheOldOneAndTheLaptopIsSignedOut()
      throws Exception {
    try (var laptop = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port);
        var phone = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port)) {
      laptop.register("marc_l", "geheim12");
      playedEvenings(accounts, evenings, "marc_l", 3);
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode reply = siteAdmin.resetPassword("marc_l", "neues-pw9");

      assertThat(reply.get("type").asString()).isEqualTo("accountOverview");
      assertThat(someone.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("rejected");
      assertThat(phone.signIn("marc_l", "neues-pw9").get("type").asString()).isEqualTo("signedIn");
      assertThat(laptop.nextMessage().get("type").asString()).isEqualTo("signedOut");
      JsonNode profile = phone.showProfile();
      assertThat(profile.get("played").asInt()).isEqualTo(3);
      assertThat(profile.get("history")).hasSize(3);
    }
  }

  @Test
  void aNewPasswordOfSevenCharactersFromTheSiteAdminIsRejectedAndTheCurrentOneStaysValid()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode reply = siteAdmin.resetPassword("marc_l", "neues-7");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Das Passwort muss mindestens 8 Zeichen lang sein.");
      assertThat(someone.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void theAccountSpam123DeletedByTheSiteAdminIsGoneFromTheListAndFromSigningIn() throws Exception {
    try (var spammer = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port)) {
      spammer.register("spam123", "geheim12");
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode overview = siteAdmin.deleteAccount("spam123");

      assertThat(overview.get("type").asString()).isEqualTo("accountOverview");
      assertThat(overview.get("accounts").isEmpty()).isTrue();
      assertThat(spammer.nextMessage().get("type").asString()).isEqualTo("signedOut");
      assertThat(someone.signIn("spam123", "geheim12").get("type").asString())
          .isEqualTo("rejected");
    }
  }

  @Test
  void spam123DeletedByTheSiteAdminDuringTheEveningPlaysOnAsAGuestAndTheEveningIsNotKeptForHim()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var spammer = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      spammer.register("spam123", "geheim12");
      String code = anna.openRoom("Anna");
      spammer.joinRoom(code, "Spam", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      spammer.nextViewIn("ROUND");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.deleteAccount("spam123");

      spammer.nextMessageOfType("signedOut");
      assertThat(rooms.find(code).players()).extracting(Player::account).containsOnlyNulls();
      spammer.buzz();
      JsonNode view = spammer.nextViewIn("RESULT");
      assertThat(RoomViews.selfIn(view)).isEqualTo("Spam");
      assertThat(RoomViews.pointsOf(view, "BLUE")).isEqualTo(10);
      assertThat(
              jdbc.sql("SELECT account_id FROM evening_players WHERE nickname = 'Spam'")
                  .query((row, number) -> Optional.ofNullable(row.getObject(1, UUID.class)))
                  .single())
          .isEmpty();
    }
  }

  @Test
  void aPlayerWhosePasswordTheSiteAdminResetsDuringTheEveningPlaysOnOnTheSeatLinkedToTheAccount()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var phone = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      phone.register("ben_k", "geheim12");
      String code = anna.openRoom("Anna");
      phone.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      phone.nextViewIn("ROUND");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.resetPassword("ben_k", "neues-pw9");

      phone.nextMessageOfType("signedOut");
      assertThat(rooms.find(code).players())
          .extracting(Player::account)
          .contains(accounts.withUsername("ben_k").orElseThrow().id());
      phone.buzz();
      JsonNode view = phone.nextViewIn("ROUND_BREAK");
      assertThat(RoomViews.selfIn(view)).isEqualTo("Ben");
      assertThat(RoomViews.pointsOf(view, "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void withoutSignInAsSiteAdminNeitherTheListNorAResetNorADeletionIsGrantedNorAnythingTold()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port);
        var someone = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      anna.register("anna", "geheim12");

      for (var device : List.of(anna, visitor)) {
        for (JsonNode reply :
            List.of(
                device.showAccounts(),
                device.resetPassword("marc_l", "neues-pw9"),
                device.deleteAccount("marc_l"))) {
          assertThat(reply.get("type").asString()).isEqualTo("rejected");
          assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Hauptadmin.");
        }
        assertThat(String.join("", device.everythingReceived())).doesNotContain("marc_l");
      }
      assertThat(someone.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void theSiteAdminOpeningTheListOfAccountsSeesNoPasswordAndNothingDerivedFromIt()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.showAccounts();

      String passwordHash = accounts.withUsername("marc_l").orElseThrow().passwordHash();
      assertThat(String.join("", siteAdmin.everythingReceived()))
          .contains("marc_l")
          .doesNotContain("geheim12")
          .doesNotContain(passwordHash)
          .doesNotContain(passwordHash.substring(7))
          .doesNotContainIgnoringCase("password");
    }
  }
}

package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.AccountStore;
import de.friendsduel.room.Nickname;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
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
class ProfileAcceptanceTest {

  static final String CROWN =
      """
      {"build":"MEDIUM","skin":"TAN","hair":"CROWN","hairColour":"BROWN","top":"HOODIE",\
      "topColour":"TEAL","extras":[]}\
      """;

  @LocalServerPort private int port;
  @Autowired private AccountStore accounts;

  @Test
  void aPlayerWhoSavesANewNicknameInTheProfileHasItSavedAndKeepsTheUsernameForSigningIn()
      throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");

      JsonNode reply = marc.saveProfile("Marc", CROWN);

      assertThat(reply.get("type").asString()).isEqualTo("profileView");
      assertThat(reply.get("nickname").asString()).isEqualTo("Marc");
      assertThat(reply.get("username").asString()).isEqualTo("marc_l");
      assertThat(accounts.withUsername("marc_l").orElseThrow().nickname())
          .isEqualTo(new Nickname("Marc"));
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"M", "   "})
  void aNicknameOfOneCharacterOrOnlySpacesIsRejectedWithTheRulesAndTheEarlierOneStaysSaved(
      String nickname) throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");

      JsonNode reply = marc.saveProfile(nickname, CROWN);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Der Spitzname muss 2 bis 20 Zeichen lang sein.");
      assertThat(accounts.withUsername("marc_l").orElseThrow().nickname())
          .isEqualTo(new Nickname("marc_l"));
    }
  }

  @Test
  void aSignedInPlayerIsShownTheSavedNicknameAndFigureOfTheOwnAccount() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");
      phone.saveProfile("Marc", CROWN);
      laptop.signIn("marc_l", "geheim12");

      JsonNode profile = laptop.showProfile();

      assertThat(profile.get("type").asString()).isEqualTo("profileView");
      assertThat(profile.get("username").asString()).isEqualTo("marc_l");
      assertThat(profile.get("nickname").asString()).isEqualTo("Marc");
      assertThat(profile.at("/avatar/hair").asString()).isEqualTo("CROWN");
    }
  }

  @Test
  void aVisitorWhoIsNotSignedInIsShownNoProfile() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.showProfile();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dafür musst du angemeldet sein.");
    }
  }

  @Test
  void aFigureSavedInTheProfileOnThePhoneComesWithSigningInOnALaptop() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");
      phone.saveProfile("Marc", CROWN);

      JsonNode signedIn = laptop.signIn("marc_l", "geheim12");

      assertThat(signedIn.get("nickname").asString()).isEqualTo("Marc");
      assertThat(signedIn.at("/avatar/hair").asString()).isEqualTo("CROWN");
    }
  }
}

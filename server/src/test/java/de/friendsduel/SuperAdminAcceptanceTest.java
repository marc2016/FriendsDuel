package de.friendsduel;

import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Player;
import de.friendsduel.room.RoomRegistry;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;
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

// Every scenario starts without accounts, rooms and log entries.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + SuperAdminAcceptanceTest.SECRET,
      "friendsduel.test-round.enabled=true",
      "friendsduel.intro.enabled=false",
      "friendsduel.break.way-back=0s"
    })
class SuperAdminAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";
  private static final String PASSWORD = "geheim12";
  private static final String ONLY_THE_SITE_ADMIN = "Das darf nur der Hauptadmin.";

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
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
  void aSuperAdminSignsInWithTheAccountAndLosesAccessTheMomentTheRoleIsTakenAway()
      throws Exception {
    try (var phone = BrowserConnection.open(port);
        var secret = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      phone.register("anna", PASSWORD);
      assertThat(messageOf(anna.signInAsSuperAdmin("anna", PASSWORD)))
          .isEqualTo("Dieses Konto ist kein Super-Admin.");
      secret.signInAsSiteAdmin(SECRET);

      JsonNode accounts = ask(secret, setSuperAdmin("anna", true), "accountOverview");

      assertThat(accounts.get("accounts").get(0).get("superAdmin").asBoolean()).isTrue();
      JsonNode overview = anna.signInAsSuperAdmin("anna", PASSWORD);
      assertThat(overview.get("type").asString()).isEqualTo("roomOverview");
      assertThat(overview.get("signedInAs").asString()).isEqualTo("anna");

      ask(secret, setSuperAdmin("anna", false), "accountOverview");

      anna.nextMessageOfType("siteAdminSignedOut");
      assertThat(messageOf(ask(anna, message("showAccounts"), "rejected")))
          .isEqualTo(ONLY_THE_SITE_ADMIN);
    }
  }

  @Test
  void aDeviceStaysSignedInToTheAdminAreaUntilItSignsOutWithAllItsPages() throws Exception {
    try (var firstPage = BrowserConnection.open(port);
        var secondPage = BrowserConnection.open(port);
        var thirdPage = BrowserConnection.open(port)) {
      firstPage.signInAsSiteAdmin(SECRET);
      String key = firstPage.siteAdminKey();

      assertThat(typeOf(secondPage.resumeSiteAdmin(key))).isEqualTo("roomOverview");
      ask(firstPage, message("signOutAsSiteAdmin"), "siteAdminSignedOut");

      secondPage.nextMessageOfType("siteAdminSignedOut");
      assertThat(typeOf(thirdPage.resumeSiteAdmin(key))).isEqualTo("siteAdminSignedOut");
      assertThat(messageOf(ask(thirdPage, message("showAccounts"), "rejected")))
          .isEqualTo(ONLY_THE_SITE_ADMIN);
    }
  }

  @Test
  void theSignInToTheAdminAreaExpiresNinetyDaysAfterTheLastVisit() throws Exception {
    try (var page = BrowserConnection.open(port);
        var laterPage = BrowserConnection.open(port);
        var latePage = BrowserConnection.open(port)) {
      page.signInAsSiteAdmin(SECRET);
      time.advanceBy(Duration.ofDays(89));
      assertThat(typeOf(laterPage.resumeSiteAdmin(page.siteAdminKey()))).isEqualTo("roomOverview");

      time.advanceBy(Duration.ofDays(89));
      assertThat(typeOf(latePage.resumeSiteAdmin(page.siteAdminKey()))).isEqualTo("roomOverview");

      time.advanceBy(Duration.ofDays(90));
      try (var tooLate = BrowserConnection.open(port)) {
        assertThat(typeOf(tooLate.resumeSiteAdmin(page.siteAdminKey())))
            .isEqualTo("siteAdminSignedOut");
      }
    }
  }

  @Test
  void theKeyOfASuperAdminEndsWithTheRoleAndWithANewPassword() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var secret = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var reopened = BrowserConnection.open(port)) {
      phone.register("anna", PASSWORD);
      secret.signInAsSiteAdmin(SECRET);
      ask(secret, setSuperAdmin("anna", true), "accountOverview");
      anna.signInAsSuperAdmin("anna", PASSWORD);
      JsonNode overview = reopened.resumeSiteAdmin(anna.siteAdminKey());
      assertThat(overview.get("signedInAs").asString()).isEqualTo("anna");

      phone.changePassword(PASSWORD, "neues-pw9");
      try (var again = BrowserConnection.open(port)) {
        assertThat(typeOf(again.resumeSiteAdmin(anna.siteAdminKey())))
            .isEqualTo("siteAdminSignedOut");
      }

      anna.nextMessageOfType("siteAdminSignedOut");
      anna.signInAsSuperAdmin("anna", "neues-pw9");
      ask(secret, setSuperAdmin("anna", false), "accountOverview");
      ask(secret, setSuperAdmin("anna", true), "accountOverview");
      try (var again = BrowserConnection.open(port)) {
        assertThat(typeOf(again.resumeSiteAdmin(anna.siteAdminKey())))
            .isEqualTo("siteAdminSignedOut");
      }
    }
  }

  private static String typeOf(JsonNode message) {
    return message.get("type").asString();
  }

  @Test
  void aNewPasswordOrSigningOutEndsTheAccessOfASuperAdmin() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var secret = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      phone.register("anna", PASSWORD);
      secret.signInAsSiteAdmin(SECRET);
      ask(secret, setSuperAdmin("anna", true), "accountOverview");
      anna.signInAsSuperAdmin("anna", PASSWORD);

      phone.changePassword(PASSWORD, "neues-pw9");
      anna.nextMessageOfType("siteAdminSignedOut");

      anna.signInAsSuperAdmin("anna", "neues-pw9");
      ask(anna, message("signOutAsSiteAdmin"), "siteAdminSignedOut");
      assertThat(messageOf(ask(anna, message("showAdminLog"), "rejected")))
          .isEqualTo(ONLY_THE_SITE_ADMIN);
    }
  }

  @Test
  void aSuperAdminCannotLockTheOwnAccountOut() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var secret = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      phone.register("anna", PASSWORD);
      secret.signInAsSiteAdmin(SECRET);
      ask(secret, setSuperAdmin("anna", true), "accountOverview");
      anna.signInAsSuperAdmin("anna", PASSWORD);

      for (String request :
          List.of(
              setSuperAdmin("Anna", false),
              block("anna", true),
              message("deleteAccount", "\"username\":\"anna\""))) {
        assertThat(messageOf(ask(anna, request, "rejected")))
            .isEqualTo("Mit deinem eigenen Konto geht das hier nicht.");
      }
      ask(anna, message("showAccounts"), "accountOverview");
    }
  }

  @Test
  void aBlockedAccountIsSignedOutEverywhereAndCannotSignInUntilItIsLetInAgain() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var secret = BrowserConnection.open(port);
        var other = BrowserConnection.open(port)) {
      phone.register("spam123", PASSWORD);
      phone.openRoom("Spam");
      secret.signInAsSiteAdmin(SECRET);
      ask(secret, setSuperAdmin("spam123", true), "accountOverview");

      JsonNode account =
          ask(secret, block("spam123", true), "accountOverview").get("accounts").get(0);

      assertThat(account.get("blocked").asBoolean()).isTrue();
      assertThat(account.get("superAdmin").asBoolean()).isFalse();
      phone.nextMessageOfType("signedOut");
      Player seat = rooms.all().iterator().next().players().getFirst();
      assertThat(seat.connected()).isTrue();
      assertThat(seat.account()).isNull();
      assertThat(messageOf(other.signIn("spam123", PASSWORD)))
          .isEqualTo("Dieses Konto ist gesperrt.");
      assertThat(messageOf(other.signIn("spam123", "falsch123")))
          .isEqualTo("Benutzername oder Passwort stimmt nicht.");
      assertThat(messageOf(ask(secret, setSuperAdmin("spam123", true), "rejected")))
          .isEqualTo("Ein gesperrtes Konto kann kein Super-Admin werden.");

      ask(secret, block("spam123", false), "accountOverview");

      assertThat(other.signIn("spam123", PASSWORD).get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void theSiteAdminMakesAnotherConnectedPlayerRoomAdminAndEveryoneReadsIt() throws Exception {
    try (var lena = BrowserConnection.open(port);
        var tom = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = lena.openRoom("Lena");
      tom.joinRoom(code, "Tom", "BLUE");
      lena.addBot("EASY", "RED");
      // Lena may add the bot only until Tom takes over her role.
      lena.nextViewWhere(view -> RoomViews.nicknamesIn(RoomViews.teamOf(view, "RED")).size() == 2);
      tv.watchRoom(code);
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.send(inRoom("appointRoomAdmin", code, "Tom"));

      for (var device : List.of(lena, tom, tv)) {
        JsonNode notice = device.nextMessageOfType("noticeFromSiteAdmin");
        assertThat(notice.get("text").asString())
            .isEqualTo("Der Super-Admin hat Tom zum Raum-Admin gemacht.");
        assertThat(notice.get("announcement").asBoolean()).isFalse();
      }
      assertThat(adminsOf(code)).containsExactly("Tom");
      String bot =
          rooms.find(code).players().stream()
              .filter(Player::isBot)
              .findFirst()
              .orElseThrow()
              .nickname()
              .value();
      assertThat(messageOf(ask(siteAdmin, inRoom("appointRoomAdmin", code, bot), "rejected")))
          .isEqualTo("Ein Bot kann nicht Raum-Admin werden.");
      assertThat(messageOf(ask(siteAdmin, inRoom("appointRoomAdmin", code, "Mia"), "rejected")))
          .isEqualTo("Die Rolle Raum-Admin kann nur an verbundene Spieler gehen.");
      assertThat(adminsOf(code)).containsExactly("Tom");
    }
  }

  @Test
  void aRemovedRoomAdminLearnsItAndTheNextPlayerTakesTheRoleUntilTheRoomIsAbandoned()
      throws Exception {
    try (var lena = BrowserConnection.open(port);
        var tom = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = lena.openRoom("Lena");
      tom.joinRoom(code, "Tom", "BLUE");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.send(inRoom("removePlayerFrom", code, "Lena"));

      lena.nextMessageOfType("removedFromRoom");
      tom.nextMessageOfType("noticeFromSiteAdmin");
      assertThat(adminsOf(code)).containsExactly("Tom");
      assertThat(messageOf(ask(siteAdmin, inRoom("removePlayerFrom", code, "Lena"), "rejected")))
          .isEqualTo("Diesen Spieler gibt es in diesem Raum nicht.");

      siteAdmin.send(inRoom("removePlayerFrom", code, "Tom"));

      tom.nextMessageOfType("removedFromRoom");
      assertThat(rooms.find(code).isAbandonedAt(time.instant().plus(Duration.ofHours(24))))
          .isTrue();
    }
  }

  @Test
  void theSiteAdminSeesTheRunningGameAndPausesAndResumesIt() throws Exception {
    try (var lena = BrowserConnection.open(port);
        var tom = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = lena.openRoom("Lena");
      tom.joinRoom(code, "Tom", "BLUE");
      siteAdmin.signInAsSiteAdmin(SECRET);
      assertThat(messageOf(ask(siteAdmin, inRoom("pauseRoom", code), "rejected")))
          .isEqualTo("Gerade läuft kein Abend.");
      lena.addTestRound(10);
      lena.addTestRound(10);
      lena.startEveningPastTheCard();
      tom.nextViewOfARound();

      JsonNode room = ask(siteAdmin, message("showServerStatus"), "serverStatusView");
      assertThat(room.get("connectedPlayers").asInt()).isEqualTo(2);
      JsonNode seen = roomSeenBy(BrowserConnection.open(port), code);
      assertThat(seen.get("game").asString()).isEqualTo("testRound");
      assertThat(seen.get("round").asInt()).isEqualTo(1);
      assertThat(seen.get("rounds").asInt()).isEqualTo(2);
      assertThat(seen.get("canBePaused").asBoolean()).isTrue();

      siteAdmin.send(inRoom("pauseRoom", code));
      tom.nextViewWhere(view -> !view.get("match").get("pause").isNull());
      assertThat(roomSeenBy(BrowserConnection.open(port), code).get("canBeResumed").asBoolean())
          .isTrue();

      siteAdmin.send(inRoom("resumeRoom", code));
      tom.nextViewWhere(view -> view.get("match").get("pause").isNull());
      assertThat(messageOf(ask(siteAdmin, inRoom("resumeRoom", code), "rejected")))
          .isEqualTo("Das Spiel ist nicht angehalten.");
    }
  }

  @Test
  void anAnnouncementReachesPlayersAndSpectatorViewsOfEveryRoomUnlessItIsEmptyOrTooLong()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.openRoom("Ben");
      tv.watchRoom(code);
      siteAdmin.signInAsSiteAdmin(SECRET);
      assertThat(messageOf(ask(siteAdmin, announce("   "), "rejected")))
          .isEqualTo("Bitte eine Nachricht eingeben.");
      assertThat(messageOf(ask(siteAdmin, announce("x".repeat(201)), "rejected")))
          .isEqualTo("Die Durchsage darf höchstens 200 Zeichen lang sein.");

      JsonNode sent = ask(siteAdmin, announce(" Gleich Neustart. "), "announcementSent");

      assertThat(sent.get("rooms").asInt()).isEqualTo(2);
      for (var device : List.of(anna, ben, tv)) {
        JsonNode notice = device.nextMessageOfType("noticeFromSiteAdmin");
        assertThat(notice.get("text").asString()).isEqualTo("Gleich Neustart.");
        assertThat(notice.get("announcement").asBoolean()).isTrue();
      }
    }
  }

  @Test
  void inMaintenanceNobodyOpensARoomWhileTheOpenOnesCanStillBeJoined() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings =
          ask(siteAdmin, message("switchMaintenance", "\"enabled\":true"), "siteSettingsView");

      assertThat(settings.get("maintenance").asBoolean()).isTrue();
      String refused = "Der Server wird gerade gewartet. Neue Räume gibt es bald wieder.";
      assertThat(messageOf(ben.openRoomSeeingView("Ben"))).isEqualTo(refused);
      assertThat(messageOf(quickGame(ben, "testRound"))).isEqualTo(refused);
      assertThat(ben.joinRoom(code, "Ben", "BLUE").get("type").asString()).isEqualTo("roomView");
    }
  }

  @Test
  void aGameSwitchedOffIsNowhereOnOfferUntilItIsSwitchedOnAgain() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).contains("estimationDuel");
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = ask(siteAdmin, switchGame("estimationDuel", false), "siteSettingsView");

      assertThat(gameIn(settings, "estimationDuel").get("switchedOn").asBoolean()).isFalse();
      assertThat(gameIn(settings, "musicQuiz").get("obstacle").isNull()).isFalse();
      assertThat(gameIn(settings, "posterRound").get("obstacle").isNull()).isTrue();
      assertThat(offeredRoundTypesIn(anna.nextView())).doesNotContain("estimationDuel");
      anna.addPlaylistEntry("estimationDuel");
      assertThat(messageOf(anna.nextRejection()))
          .isEqualTo("Dieser Rundentyp wird gerade nicht angeboten.");
      assertThat(ask(ben, message("showGameCatalog"), "gameCatalog").toString())
          .doesNotContain("\"estimationDuel\"");
      quickGame(ben, "estimationDuel");
      assertThat(messageOf(ben.nextRejection()))
          .isEqualTo("Dieses Spiel ist gerade nicht verfügbar.");

      ask(siteAdmin, switchGame("estimationDuel", true), "siteSettingsView");

      assertThat(offeredRoundTypesIn(anna.nextView())).contains("estimationDuel");
      assertThat(messageOf(ask(siteAdmin, switchGame("nonsense", false), "rejected")))
          .isEqualTo("Diesen Rundentyp gibt es nicht.");
    }
  }

  @Test
  void theLogNamesWhoDidWhatWithoutSecretsAndForgetsItAfterNinetyDays() throws Exception {
    try (var phone = BrowserConnection.open(port);
        var host = BrowserConnection.open(port);
        var secret = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      phone.register("anna", PASSWORD);
      String code = host.openRoom("Ben");
      secret.signInAsSiteAdmin(SECRET);
      ask(secret, setSuperAdmin("anna", true), "accountOverview");
      anna.signInAsSuperAdmin("anna", PASSWORD);
      anna.closeRoom(code);
      host.nextMessageOfType("roomClosed");
      ask(
          secret,
          message("saveLanguageModel", "\"url\":\"http://x\",\"model\":\"m\",\"apiKey\":\"sk-42\""),
          "siteSettingsView");
      ask(
          secret,
          message("resetPassword", "\"username\":\"anna\",\"newPassword\":\"neues-pw9\""),
          "accountOverview");
      ask(secret, setSuperAdmin("nobody", true), "rejected");

      JsonNode log = ask(secret, message("showAdminLog"), "adminLogView");

      assertThat(
              log.get("entries")
                  .valueStream()
                  .map(
                      entry -> entry.get("actor").asString() + ": " + entry.get("text").asString()))
          .containsExactly(
              "Geheimnis: Passwort von anna zurückgesetzt",
              "Geheimnis: Sprachmodell gespeichert",
              "anna: Raum " + code + " geschlossen",
              "anna: Angemeldet",
              "Geheimnis: anna zum Super-Admin gemacht",
              "Geheimnis: Angemeldet");
      assertThat(log.toString()).doesNotContain("sk-42", "neues-pw9", SECRET);
      time.advanceBy(Duration.ofDays(91));
      assertThat(ask(secret, message("showAdminLog"), "adminLogView").get("entries").isEmpty())
          .isTrue();
    }
  }

  @Test
  void theServerStatusCountsRoomsPlayersAndAccounts() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      anna.register("anna", PASSWORD);
      anna.openRoom("Anna");
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode status = ask(siteAdmin, message("showServerStatus"), "serverStatusView");

      assertThat(status.get("version").asString()).isEqualTo("Entwicklung");
      assertThat(status.get("rooms").asInt()).isEqualTo(1);
      assertThat(status.get("connectedPlayers").asInt()).isEqualTo(1);
      assertThat(status.get("accounts").asInt()).isEqualTo(1);
      assertThat(status.get("databaseBytes").asLong()).isPositive();
      assertThat(status.get("startedAt").asLong()).isPositive();
    }
  }

  @Test
  void theStatisticsCountRoomsPeopleAndHowTheirGamesEnded() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      JsonNode nothingYet = usageOfTheLastDays(siteAdmin, 7);
      assertThat(nothingYet.get("countedSince").isNull()).isTrue();
      assertThat(nothingYet.get("games").isEmpty()).isTrue();
      assertThat(nothingYet.get("unplayedGames").toString()).contains("\"Schätzduell\"");

      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addBot("EASY", "RED");
      anna.addTestRound(10);
      anna.addTestRound(10);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      ben.nextViewOfARound();
      ben.buzz();
      ben.nextViewIn("ROUND_BREAK");
      anna.startNextRound();
      ben.nextViewIn("ROUND");
      anna.skipRound();
      ben.nextViewIn("ROUND_BREAK");
      anna.startNextRound();
      ben.nextViewIn("ROUND");
      siteAdmin.closeRoom(code);
      ben.nextMessageOfType("roomClosed");

      JsonNode usage = usageOfTheLastDays(siteAdmin, 7);

      assertThat(usage.get("countedSince").asString()).isEqualTo("2026-11-28");
      assertThat(usage.get("perDay").size()).isEqualTo(7);
      assertThat(usage.get("perDay").get(6).toString())
          .isEqualTo("{\"day\":\"2026-11-28\",\"rooms\":1,\"players\":2}");
      assertThat(usage.get("games").size()).isEqualTo(1);
      JsonNode game = usage.get("games").get(0);
      assertThat(game.get("name").asString()).isEqualTo("Testrunde");
      assertThat(game.get("finished").asInt()).isEqualTo(1);
      assertThat(game.get("skipped").asInt()).isEqualTo(1);
      assertThat(game.get("abandoned").asInt()).isEqualTo(1);
      assertThat(usage.get("unplayedGames").toString()).doesNotContain("Testrunde");
      assertThat(messageOf(ask(siteAdmin, usageRequest(8), "rejected")))
          .isEqualTo("Diesen Zeitraum gibt es nicht.");
    }
  }

  private static JsonNode usageOfTheLastDays(BrowserConnection siteAdmin, int days)
      throws Exception {
    return ask(siteAdmin, usageRequest(days), "usageStatisticsView");
  }

  private static String usageRequest(int days) {
    return message("showUsageStatistics", "\"days\":" + days);
  }

  @Test
  void withoutTheRoleEveryRequestToTheAdminAreaIsRejectedAndChangesNothing() throws Exception {
    try (var lena = BrowserConnection.open(port);
        var tom = BrowserConnection.open(port)) {
      lena.register("lena", PASSWORD);
      String code = lena.openRoom("Lena");
      tom.joinRoom(code, "Tom", "BLUE");

      for (var visitor : List.of(lena, tom)) {
        for (String request :
            List.of(
                setSuperAdmin("lena", true),
                block("lena", true),
                inRoom("appointRoomAdmin", code, "Tom"),
                inRoom("removePlayerFrom", code, "Tom"),
                inRoom("pauseRoom", code),
                inRoom("resumeRoom", code),
                message("showServerStatus"),
                announce("Hallo"),
                message("switchMaintenance", "\"enabled\":true"),
                switchGame("estimationDuel", false),
                message("showAdminLog"),
                message("showUsageStatistics", "\"days\":7"))) {
          assertThat(messageOf(ask(visitor, request, "rejected")))
              .as(request)
              .isEqualTo(ONLY_THE_SITE_ADMIN);
        }
      }
      assertThat(adminsOf(code)).containsExactly("Lena");
      assertThat(rooms.find(code).players()).hasSize(2);
    }
  }

  private JsonNode roomSeenBy(BrowserConnection siteAdmin, String code) throws Exception {
    try (siteAdmin) {
      return siteAdmin
          .signInAsSiteAdmin(SECRET)
          .get("rooms")
          .valueStream()
          .filter(room -> room.get("code").asString().equals(code))
          .findFirst()
          .orElseThrow();
    }
  }

  private List<String> adminsOf(String code) {
    return rooms.find(code).players().stream()
        .filter(Player::admin)
        .map(player -> player.nickname().value())
        .toList();
  }

  private static JsonNode gameIn(JsonNode settings, String id) {
    return settings
        .get("games")
        .valueStream()
        .filter(game -> game.get("id").asString().equals(id))
        .findFirst()
        .orElseThrow();
  }

  private static JsonNode ask(BrowserConnection device, String request, String answer)
      throws Exception {
    device.send(request);
    return device.nextMessageOfType(answer);
  }

  private static JsonNode quickGame(BrowserConnection device, String game) throws Exception {
    device.send(
        message(
            "openQuickGame", "\"nickname\":\"Ben\",\"team\":\"RED\",\"game\":\"" + game + "\""));
    return device.nextMessage();
  }

  private static String messageOf(JsonNode rejection) {
    assertThat(rejection.get("type").asString()).isEqualTo("rejected");
    return rejection.get("message").asString();
  }

  private static String message(String type, String... fields) {
    return "{\"type\":\"" + type + "\"" + (fields.length == 0 ? "" : "," + fields[0]) + "}";
  }

  private static String setSuperAdmin(String username, boolean superAdmin) {
    return message(
        "setSuperAdmin", "\"username\":\"%s\",\"superAdmin\":%s".formatted(username, superAdmin));
  }

  private static String block(String username, boolean blocked) {
    return message(
        "blockAccount", "\"username\":\"%s\",\"blocked\":%s".formatted(username, blocked));
  }

  private static String inRoom(String type, String code) {
    return message(type, "\"code\":\"%s\"".formatted(code));
  }

  private static String inRoom(String type, String code, String nickname) {
    return message(type, "\"code\":\"%s\",\"nickname\":\"%s\"".formatted(code, nickname));
  }

  private static String announce(String text) {
    return message("sendAnnouncement", "\"text\":\"" + text + "\"");
  }

  private static String switchGame(String game, boolean enabled) {
    return message("switchGame", "\"game\":\"%s\",\"enabled\":%s".formatted(game, enabled));
  }
}

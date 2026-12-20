package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static de.friendsduel.RoomViews.pointsOf;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts from the start values, without settings saved by an earlier one.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.site-admin.secret=" + SiteSettingsAcceptanceTest.SECRET)
class SiteSettingsAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

  @LocalServerPort private int port;

  @Test
  void withoutSignInAsSiteAdminNeitherShowingNorSwitchingTheSettingsIsGrantedNorAnythingTold()
      throws Exception {
    try (var playerWithAccount = BrowserConnection.open(port);
        var roomAdmin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      playerWithAccount.register("marc_l", "geheim12");
      roomAdmin.openRoom("Anna");

      for (var device : List.of(playerWithAccount, roomAdmin, visitor)) {
        for (JsonNode reply : List.of(device.showSiteSettings(), device.switchTestRound(true))) {
          assertThat(reply.get("type").asString()).isEqualTo("rejected");
          assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Hauptadmin.");
        }
        assertThat(String.join("", device.everythingReceived()))
            .doesNotContain("siteSettings")
            .doesNotContain("testRoundEnabled");
      }
      siteAdmin.signInAsSiteAdmin(SECRET);
      assertThat(siteAdmin.showSiteSettings().get("testRoundEnabled").asBoolean()).isFalse();
    }
  }

  @Test
  void theSignedInSiteAdminOpeningTheSettingsSeesTheTestRoundSwitchedOff() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.showSiteSettings();

      assertThat(settings.get("type").asString()).isEqualTo("siteSettingsView");
      assertThat(settings.get("testRoundEnabled").asBoolean()).isFalse();
    }
  }

  @Test
  void theTestRoundSwitchedOnByTheSiteAdminIsShownSwitchedOnAndOfferedFromNowOn() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.switchTestRound(true);

      assertThat(settings.get("testRoundEnabled").asBoolean()).isTrue();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).contains("testRound");
    }
  }

  @Test
  void theTestRoundSwitchedOffByTheSiteAdminIsShownSwitchedOffAndNoLongerOffered()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.switchTestRound(true);

      JsonNode settings = siteAdmin.switchTestRound(false);

      assertThat(settings.get("testRoundEnabled").asBoolean()).isFalse();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).doesNotContain("testRound");
    }
  }

  @Test
  void aTestRoundSwitchedOnWhileTheServerRunsCanBeAddedToThePlaylistOfAnOpenRoom()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.switchTestRound(true);
      anna.addTestRound(10);

      assertThat(nextViewWithAPlaylistOf(anna).get("playlist").findValuesAsString("roundType"))
          .containsExactly("testRound");
    }
  }

  @Test
  void theTestRoundSwitchedOnAppearsInTheSelectionOfARoomInTheLobbyWithoutReloading()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).doesNotContain("testRound");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.switchTestRound(true);

      assertThat(offeredRoundTypesIn(anna.nextView())).contains("testRound");
    }
  }

  @Test
  void theTestRoundSwitchedOnIsOfferedInBothRoomsInTheLobby() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      cleo.openRoom("Cleo");
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.switchTestRound(true);

      assertThat(offeredRoundTypesIn(anna.nextView())).contains("testRound");
      assertThat(offeredRoundTypesIn(cleo.nextView())).contains("testRound");
    }
  }

  @Test
  void theTestRoundSwitchedOnDuringTheEveningIsOfferedOnceTheRoomIsBackInTheLobby()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      eveningOfTestRoundsSwitchedOffAfterwards(1, siteAdmin, anna, ben);

      siteAdmin.switchTestRound(true);
      skipViews(1, anna, ben);
      ben.buzz();
      skipViews(1, anna, ben);
      anna.returnToLobby();

      JsonNode view = anna.nextView();
      assertThat(view.get("phase").asString()).isEqualTo("LOBBY");
      assertThat(offeredRoundTypesIn(view)).contains("testRound");
    }
  }

  @Test
  void aTestRoundInThePlaylistIsPlayedAsUsualAndAwardsItsPointsAfterItWasSwitchedOff()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      eveningOfTestRoundsSwitchedOffAfterwards(1, siteAdmin, anna, ben);
      ben.buzz();

      JsonNode view = anna.nextView();
      assertThat(view.get("phase").asString()).isEqualTo("RESULT");
      assertThat(pointsOf(view, "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void aLaterTestRoundOfARunningEveningStaysInThePlaylistAndIsPlayedWhenSwitchedOffMeanwhile()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      siteAdmin.switchTestRound(true);
      skipViews(1, anna, ben);
      anna.addTestRound(10);
      anna.addTestRound(20);
      skipViews(2, anna, ben);
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);
      ben.buzz();
      skipViews(1, anna, ben);

      siteAdmin.switchTestRound(false);

      assertThat(anna.nextView().get("playlist").findValuesAsString("roundType"))
          .containsExactly("testRound", "testRound");
      skipViews(1, ben);
      anna.startNextRound();
      skipViews(1, anna, ben);
      ben.buzz();
      JsonNode view = anna.nextView();
      assertThat(view.get("phase").asString()).isEqualTo("RESULT");
      assertThat(pointsOf(view, "BLUE")).isEqualTo(30);
    }
  }

  @Test
  void testRoundsInTheLobbyCanBeMovedSetMultipliedAndRemovedAfterTheTestRoundWasSwitchedOff()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      anna.openRoom("Anna");
      siteAdmin.switchTestRound(true);
      anna.nextView();
      anna.addTestRound(10);
      anna.addTestRound(20);
      skipViews(2, anna);
      siteAdmin.switchTestRound(false);
      anna.nextView();

      anna.send(
          """
          {"type":"movePlaylistEntry","from":0,"to":1}
          """);
      assertThat(pointsInThePlaylistOf(anna.nextView())).containsExactly(20, 10);
      anna.setPlaylistEntrySettings(0, "{\"points\":30}");
      assertThat(pointsInThePlaylistOf(anna.nextView())).containsExactly(30, 10);
      anna.setMultiplier(0, 2);
      assertThat(anna.nextView().get("playlist").get(0).get("multiplier").asInt()).isEqualTo(2);
      anna.send(
          """
          {"type":"removePlaylistEntry","position":0}
          """);
      assertThat(pointsInThePlaylistOf(anna.nextView())).containsExactly(10);
    }
  }

  @Test
  void aSwitchedOffTestRoundStaysInTheViewWithItsNameAndDefaultsButAsNotOffered() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode testRound = roundType(anna.openRoomSeeingView("Anna"), "testRound");

      assertThat(testRound.get("name").asString()).isEqualTo("Testrunde");
      assertThat(testRound.get("defaultSettings").get("points").asInt()).isEqualTo(10);
      assertThat(testRound.get("offered").asBoolean()).isFalse();
      assertThat(testRound.get("notOfferedReason").asString())
          .isEqualTo("Im Admin-Bereich ausgeschaltet.");
    }
  }

  private static List<Integer> pointsInThePlaylistOf(JsonNode view) {
    return view.get("playlist")
        .valueStream()
        .map(entry -> entry.get("settings").get("points").asInt())
        .toList();
  }

  private static void eveningOfTestRoundsSwitchedOffAfterwards(
      int rounds, BrowserConnection siteAdmin, BrowserConnection anna, BrowserConnection ben)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    siteAdmin.switchTestRound(true);
    skipViews(1, anna, ben);
    for (int round = 0; round < rounds; round++) {
      anna.addTestRound(10);
      skipViews(1, anna, ben);
    }
    siteAdmin.switchTestRound(false);
    skipViews(1, anna, ben);
    anna.startEveningPastTheCard();
    skipViews(2, anna, ben);
  }

  private static JsonNode roundType(JsonNode view, String id) {
    return view.get("roundTypes")
        .valueStream()
        .filter(roundType -> roundType.get("id").asString().equals(id))
        .findFirst()
        .orElseThrow();
  }

  private static JsonNode nextViewWithAPlaylistOf(BrowserConnection device) throws Exception {
    JsonNode view = device.nextView();
    return view.get("playlist").isEmpty() ? nextViewWithAPlaylistOf(device) : view;
  }
}

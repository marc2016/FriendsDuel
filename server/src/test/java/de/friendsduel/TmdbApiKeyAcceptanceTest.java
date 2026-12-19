package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.contentOfRoundIn;
import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import java.util.List;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;

// Every scenario starts without a key, without settings saved by an earlier one.
@ExtendWith(OutputCaptureExtension.class)
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.site-admin.secret=" + TmdbApiKeyAcceptanceTest.SECRET)
class TmdbApiKeyAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

  private static final int PAGES_PER_SELECTION = 3;
  private static final int FULL_LOAD = MovieSelection.all().size() * PAGES_PER_SELECTION;
  private static final String OTHER_ACCEPTED_KEY = "other-fake-tmdb-key";
  private static final FakeTmdb TMDB = FakeTmdb.start();

  @DynamicPropertySource
  static void tmdbWithoutKey(DynamicPropertyRegistry properties) {
    TMDB.offerPopular(FakeTmdb.movies(1, 20));
    properties.add("friendsduel.tmdb.api-url", TMDB::apiUrl);
    properties.add("friendsduel.tmdb.image-url", TMDB::imageUrl);
  }

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  @LocalServerPort private int port;

  @Test
  void aKeyAcceptedByTmdbIsShownAsSetAndMoviePostersAreOfferedFromNowOn() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);

      assertThat(settings.get("type").asString()).isEqualTo("siteSettingsView");
      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isTrue();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).contains("posterRound");
    }
  }

  @Test
  void aKeyRejectedByTmdbIsRejectedWithTheReasonAndNeitherAKeyIsSetNorMoviePostersOffered()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode reply = siteAdmin.saveTmdbApiKey("wrong-key");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("TMDB hat diesen Schlüssel nicht angenommen.");
      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isFalse();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna")))
          .doesNotContain("posterRound");
    }
  }

  @Test
  void whileTmdbIsUnreachableAKeyIsRejectedAsNotSavedAndTheSettingsStayAsTheyWere()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      TMDB.switchTo(FakeTmdb.Mode.UNREACHABLE);

      JsonNode reply;
      try {
        reply = siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);
      } finally {
        TMDB.switchTo(FakeTmdb.Mode.ANSWERING);
      }

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("TMDB ist gerade nicht erreichbar. Der Schlüssel wurde nicht gespeichert.");
      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isFalse();
    }
  }

  @Test
  void anEmptyOrBlankKeyIsRejectedWithoutAskingTmdbAndTheSettingsStayAsTheyWere() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      int requestsBefore = TMDB.authenticationRequests();

      for (String blank : List.of("", "   ")) {
        JsonNode reply = siteAdmin.saveTmdbApiKey(blank);

        assertThat(reply.get("type").asString()).isEqualTo("rejected");
        assertThat(reply.get("message").asString())
            .isEqualTo("Bitte einen TMDB-Schlüssel eingeben.");
      }
      assertThat(TMDB.authenticationRequests()).isEqualTo(requestsBefore);
      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isFalse();
    }
  }

  @Test
  void aValidKeyWithASpaceBeforeAndAfterAppliesWithoutTheSpacesAndTmdbAcceptsIt() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.saveTmdbApiKey(" " + FakeTmdb.ACCEPTED_KEY + " ");

      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isTrue();
      await()
          .untilAsserted(() ->
              assertThat(TMDB.discoverQueries())
                  .last()
                  .satisfies(
                      query -> assertThat(query).containsEntry("api_key", FakeTmdb.ACCEPTED_KEY)));
    }
  }

  @Test
  void aReplacedKeyIsTheOnlyOneTmdbIsAskedWithFromThenOn() throws Exception {
    TMDB.acceptKey(OTHER_ACCEPTED_KEY);
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      int firstLoad = TMDB.discoverQueries().size();
      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);
      await().until(() -> TMDB.discoverQueries().size() == firstLoad + FULL_LOAD);

      siteAdmin.saveTmdbApiKey(OTHER_ACCEPTED_KEY);

      await().until(() -> TMDB.discoverQueries().size() == firstLoad + 2 * FULL_LOAD);
      assertThat(TMDB.discoverQueries().subList(firstLoad + FULL_LOAD, firstLoad + 2 * FULL_LOAD))
          .allSatisfy(query -> assertThat(query).containsEntry("api_key", OTHER_ACCEPTED_KEY));
    }
  }

  @Test
  void aReplacementRejectedByTmdbLeavesTheFormerKeyInForce() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      int firstLoad = TMDB.discoverQueries().size();
      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);

      JsonNode reply = siteAdmin.saveTmdbApiKey("wrong-key");

      assertThat(reply.get("message").asString())
          .isEqualTo("TMDB hat diesen Schlüssel nicht angenommen.");
      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isTrue();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).contains("posterRound");
      await().until(() -> TMDB.discoverQueries().size() == firstLoad + FULL_LOAD);
      assertThat(TMDB.discoverQueries().subList(firstLoad, firstLoad + FULL_LOAD))
          .allSatisfy(query -> assertThat(query).containsEntry("api_key", FakeTmdb.ACCEPTED_KEY));
    }
  }

  @Test
  void aRemovedKeyIsShownAsNoneAndMoviePostersAreNoLongerOfferedFromNowOn() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);

      JsonNode settings = siteAdmin.removeTmdbApiKey();

      assertThat(settings.get("type").asString()).isEqualTo("siteSettingsView");
      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isFalse();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna")))
          .doesNotContain("posterRound");
    }
  }

  @Test
  void afterTheKeyIsRemovedWhileTheServerRunsNoNewRequestReachesTmdb() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      int firstLoad = TMDB.discoverQueries().size();
      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);
      await().until(() -> TMDB.discoverQueries().size() == firstLoad + FULL_LOAD);
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry("posterRound");
      skipViews(2, anna);
      siteAdmin.skipEverythingSoFar();

      siteAdmin.removeTmdbApiKey();

      assertThat(offeredRoundTypesIn(anna.nextView())).doesNotContain("posterRound");
      anna.startEveningPastTheCard();
      assertThat(contentOfRoundIn(anna.nextViewOfARound()).get("phase").asString())
          .isEqualTo("unavailable");
      assertThat(TMDB.discoverQueries()).hasSize(firstLoad + FULL_LOAD);
    }
  }

  @Test
  void aKeySavedWhileTheServerRunsLetsTheRoomAdminAddMoviePostersThatShowPostersOnceLoaded()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      siteAdmin.signInAsSiteAdmin(SECRET);
      int firstLoad = TMDB.discoverQueries().size();

      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);
      await().until(() -> TMDB.discoverQueries().size() == firstLoad + FULL_LOAD);

      assertThat(offeredRoundTypesIn(anna.nextView())).contains("posterRound");
      anna.addPlaylistEntry("posterRound");
      anna.nextView();
      anna.startEveningPastTheCard();
      JsonNode round = contentOfRoundIn(anna.nextViewOfARound());
      assertThat(round.get("phase").asString()).isEqualTo("revealing");
      assertThat(round.get("imageUrl").asString()).startsWith("/poster-images/");
    }
  }

  @Test
  void afterTheKeyIsRemovedMoviePostersLeaveTheSelectionOfAnOpenLobbyButStayInItsPlaylist()
      throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("posterRound");
      skipViews(1, anna, ben);

      siteAdmin.removeTmdbApiKey();

      for (var device : List.of(anna, ben)) {
        JsonNode view = device.nextView();
        assertThat(offeredRoundTypesIn(view)).doesNotContain("posterRound");
        assertThat(view.get("playlist").findValuesAsString("roundType"))
            .containsExactly("posterRound");
      }
    }
  }

  @Test
  void withoutSignInAsSiteAdminNeitherSavingNorRemovingAKeyIsGrantedNorTmdbAskedNorAnythingTold()
      throws Exception {
    try (var playerWithAccount = BrowserConnection.open(port);
        var roomAdmin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.saveTmdbApiKey(FakeTmdb.ACCEPTED_KEY);
      playerWithAccount.register("marc_l", "geheim12");
      roomAdmin.openRoom("Anna");
      int checksBefore = TMDB.authenticationRequests();

      for (var device : List.of(playerWithAccount, roomAdmin, visitor)) {
        for (JsonNode reply :
            List.of(device.saveTmdbApiKey("other-key"), device.removeTmdbApiKey())) {
          assertThat(reply.get("type").asString()).isEqualTo("rejected");
          assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Hauptadmin.");
        }
        assertThat(String.join("", device.everythingReceived()))
            .doesNotContain("siteSettings")
            .doesNotContain("tmdbApiKeySet");
      }
      assertThat(TMDB.authenticationRequests()).isEqualTo(checksBefore);
      siteAdmin.skipEverythingSoFar();
      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isTrue();
    }
  }

  @Test
  void theSiteAdminReceivesThatAKeyIsSetButNeitherTheKeyNorAnyPartOfIt() throws Exception {
    String key = "7c1e9a0b52d84f36a9e1";
    TMDB.acceptKey(key);
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.showSiteSettings();

      JsonNode settings = siteAdmin.saveTmdbApiKey(key);

      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isTrue();
      anna.nextView();
      for (var device : List.of(siteAdmin, anna)) {
        String received = String.join("", device.everythingReceived());
        for (int start = 0; start + 6 <= key.length(); start++) {
          assertThat(received).doesNotContain(key.substring(start, start + 6));
        }
      }
    }
  }

  @Test
  void noKeyEnteredAppearsInTheLogWhenSavedRejectedRemovedOrRejectedByTmdbLater(CapturedOutput log)
      throws Exception {
    String savedKey = "5d2f8e61c0a94b7d83fe";
    String rejectedKey = "9b47c2e0d1f64a38b5c7";
    TMDB.acceptKey(savedKey);
    TMDB.switchTo(FakeTmdb.Mode.REJECTING_THE_KEY);
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.saveTmdbApiKey(savedKey);
      await().until(() -> log.getAll().contains("TMDB rejected the API key"));
      siteAdmin.saveTmdbApiKey(rejectedKey);
      siteAdmin.removeTmdbApiKey();

      assertThat(log.getAll()).doesNotContain(savedKey).doesNotContain(rejectedKey);
    } finally {
      TMDB.switchTo(FakeTmdb.Mode.ANSWERING);
    }
  }

  @Test
  void aKeyWithBracesIsRejectedWithTheReasonKeepsTheConnectionAndStaysOutOfTheLog(
      CapturedOutput log) throws Exception {
    String key = "7f3a{c91e}d2b4";
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode reply = siteAdmin.saveTmdbApiKey(key);

      assertThat(reply.get("message").asString())
          .isEqualTo("TMDB hat diesen Schlüssel nicht angenommen.");
      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isFalse();
      assertThat(log.getAll()).doesNotContain("c91e");
    }
  }
}

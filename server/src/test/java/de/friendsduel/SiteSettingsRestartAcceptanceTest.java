package de.friendsduel;

import static de.friendsduel.RestartableServers.portOf;
import static de.friendsduel.RestartableServers.startServerOn;
import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import java.util.stream.Stream;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.context.ConfigurableApplicationContext;
import tools.jackson.databind.JsonNode;

class SiteSettingsRestartAcceptanceTest {

  private static final String SECRET = "Sesam öffne dich";

  private static final FakeTmdb TMDB = FakeTmdb.start();

  private final TestDatabase database = TestDatabase.createFresh();

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  @Test
  void theSiteAdminOpeningTheSettingsSeesTheKeyOfTheServerConfigurationSetAndTheTestRoundOff()
      throws Exception {
    try (var server =
            startServer("--friendsduel.tmdb.api-key=" + FakeTmdb.ACCEPTED_KEY, tmdbApiUrl());
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.showSiteSettings();

      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isTrue();
      assertThat(settings.get("testRoundEnabled").asBoolean()).isFalse();
    }
  }

  @Test
  void withTheTestRoundSwitchedOnInTheServerConfigurationAndNothingSavedItIsOfferedAndShownOn()
      throws Exception {
    try (var server = startServer("--friendsduel.test-round.enabled=true");
        var siteAdmin = BrowserConnection.open(portOf(server));
        var anna = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(siteAdmin.showSiteSettings().get("testRoundEnabled").asBoolean()).isTrue();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).contains("testRound");
    }
  }

  @Test
  void theTestRoundSwitchedOffByTheSiteAdminStaysOffAfterARestartDespiteTheStartValueOn()
      throws Exception {
    try (var server = startServer("--friendsduel.test-round.enabled=true");
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.switchTestRound(false);
    }

    try (var restarted = startServer("--friendsduel.test-round.enabled=true");
        var siteAdmin = BrowserConnection.open(portOf(restarted));
        var anna = BrowserConnection.open(portOf(restarted))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(siteAdmin.showSiteSettings().get("testRoundEnabled").asBoolean()).isFalse();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).doesNotContain("testRound");
    }
  }

  @Test
  void theTestRoundSwitchedOnByTheSiteAdminIsStillOnAfterARestart() throws Exception {
    try (var server = startServer("--friendsduel.test-round.enabled=false");
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.switchTestRound(true);
    }

    try (var restarted = startServer("--friendsduel.test-round.enabled=false");
        var siteAdmin = BrowserConnection.open(portOf(restarted))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(siteAdmin.showSiteSettings().get("testRoundEnabled").asBoolean()).isTrue();
    }
  }

  @Test
  void withAKeyAndTheTestRoundInTheServerConfigurationAndNothingSavedBothAreOfferedAndShownOn()
      throws Exception {
    try (var server =
            startServer(
                "--friendsduel.tmdb.api-key=" + FakeTmdb.ACCEPTED_KEY,
                "--friendsduel.test-round.enabled=true",
                tmdbApiUrl());
        var siteAdmin = BrowserConnection.open(portOf(server));
        var anna = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.showSiteSettings();

      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isTrue();
      assertThat(settings.get("testRoundEnabled").asBoolean()).isTrue();
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna")))
          .contains("posterRound", "testRound");
    }
  }

  @Test
  void aKeyRemovedByTheSiteAdminStaysRemovedAfterARestartDespiteTheStartValue() throws Exception {
    String withStartKey = "--friendsduel.tmdb.api-key=" + FakeTmdb.ACCEPTED_KEY;
    try (var server = startServer(withStartKey, tmdbApiUrl());
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.removeTmdbApiKey();
    }

    try (var restarted = startServer(withStartKey, tmdbApiUrl());
        var siteAdmin = BrowserConnection.open(portOf(restarted))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isFalse();
    }
  }

  @Test
  void switchingOnlyTheTestRoundOffKeepsTheKeyOfTheServerConfigurationAfterARestart()
      throws Exception {
    String[] startValues = {
      "--friendsduel.tmdb.api-key=" + FakeTmdb.ACCEPTED_KEY,
      "--friendsduel.test-round.enabled=true",
      tmdbApiUrl()
    };
    try (var server = startServer(startValues);
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.switchTestRound(false);
    }

    try (var restarted = startServer(startValues);
        var siteAdmin = BrowserConnection.open(portOf(restarted))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.showSiteSettings();
      assertThat(settings.get("tmdbApiKeySet").asBoolean()).isTrue();
      assertThat(settings.get("testRoundEnabled").asBoolean()).isFalse();
    }
  }

  @Test
  void withAnEmptyKeyInTheServerConfigurationAndNothingSavedTheSettingsShowNoKey()
      throws Exception {
    try (var server = startServer("--friendsduel.tmdb.api-key=", tmdbApiUrl());
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(siteAdmin.showSiteSettings().get("tmdbApiKeySet").asBoolean()).isFalse();
    }
  }

  @Test
  void maintenanceAndAGameSwitchedOffHoldAfterARestart() throws Exception {
    try (var server = startServer();
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.send("{\"type\":\"switchMaintenance\",\"enabled\":true}");
      siteAdmin.nextMessageOfType("siteSettingsView");
      siteAdmin.send("{\"type\":\"switchGame\",\"game\":\"tapRace\",\"enabled\":false}");
      siteAdmin.nextMessageOfType("siteSettingsView");
    }

    try (var restarted = startServer();
        var siteAdmin = BrowserConnection.open(portOf(restarted))) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode settings = siteAdmin.showSiteSettings();
      assertThat(settings.get("maintenance").asBoolean()).isTrue();
      assertThat(
              settings
                  .get("games")
                  .valueStream()
                  .filter(game -> !game.get("switchedOn").asBoolean())
                  .map(game -> game.get("id").asString()))
          .containsExactly("tapRace");
    }
  }

  private ConfigurableApplicationContext startServer(String... startValues) {
    return startServerOn(
        database,
        Stream.concat(
                Stream.of(startValues), Stream.of("--friendsduel.site-admin.secret=" + SECRET))
            .toArray(String[]::new));
  }

  private static String tmdbApiUrl() {
    return "--friendsduel.tmdb.api-url=" + TMDB.apiUrl();
  }
}

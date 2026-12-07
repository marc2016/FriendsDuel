package de.friendsduel;

import static de.friendsduel.RestartableServers.portOf;
import static de.friendsduel.RestartableServers.startServerOn;
import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.ConfigurableApplicationContext;

class SiteSettingsRestartAcceptanceTest {

  private static final String SECRET = "Sesam öffne dich";

  private final TestDatabase database = TestDatabase.createFresh();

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

  private ConfigurableApplicationContext startServer(String startValue) {
    return startServerOn(database, startValue, "--friendsduel.site-admin.secret=" + SECRET);
  }
}

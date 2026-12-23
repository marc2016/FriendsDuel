package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;

class CountedEveningRestartAcceptanceTest {

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void anEveningCountsOnceForEveryAccountAfterReloadingReconnectingAndRestartingTheServer()
      throws Exception {
    String sessionKeyOfMarc;
    ConfigurableApplicationContext server = startServer();
    try (var marc = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      marc.register("marc_l", "geheim12");
      String code = marc.openRoom("Marc");
      ben.register("ben", "geheim12");
      ben.joinRoom(code, "Ben", "BLUE");
      marc.addTestRound(10);
      marc.startEveningPastTheCard();
      marc.nextViewIn("ROUND");
      marc.buzz();
      marc.nextViewIn("RESULT");
      sessionKeyOfMarc = marc.sessionKey();
    }
    try (var reloaded = BrowserConnection.open(portOf(server))) {
      reloaded.signIn("marc_l", "geheim12");
      assertThat(reloaded.returnToSeat(sessionKeyOfMarc).get("phase").asString())
          .isEqualTo("RESULT");

      server.close();
    }
    try (var restarted = startServer();
        var marc = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted))) {
      marc.signIn("marc_l", "geheim12");
      assertThat(marc.returnToSeat(sessionKeyOfMarc).get("phase").asString()).isEqualTo("RESULT");
      ben.signIn("ben", "geheim12");

      assertThat(marc.showProfileWaitingForIt().get("played").asInt()).isEqualTo(1);
      assertThat(ben.showProfileWaitingForIt().get("played").asInt()).isEqualTo(1);
    }
  }

  private ConfigurableApplicationContext startServer() {
    return new SpringApplicationBuilder(FriendsDuelApplication.class)
        .initializers(context ->
            ((GenericApplicationContext) context)
                .registerBean(
                    ArtificialTime.class,
                    ArtificialTime::new,
                    definition -> definition.setPrimary(true)))
        .run(
            "--server.port=0",
            "--friendsduel.test-round.enabled=true",
            "--spring.datasource.url=" + database.url(),
            "--spring.datasource.username=" + database.username(),
            "--spring.datasource.password=" + database.password());
  }

  private static int portOf(ConfigurableApplicationContext server) {
    return server.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
  }
}

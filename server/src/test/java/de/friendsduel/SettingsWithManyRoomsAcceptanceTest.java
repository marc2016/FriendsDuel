package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.Team;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

/** Rooms wait for their players for a long time, so a server holds many that nobody is in. */
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + SettingsWithManyRoomsAcceptanceTest.SECRET,
      "friendsduel.catalog.kept=10s"
    })
class SettingsWithManyRoomsAcceptanceTest {

  static final String SECRET = "a-secret-that-is-long-enough";
  private static final int ROOMS = 300;

  @LocalServerPort private int port;
  @Autowired private RoomRegistry rooms;

  @Test
  void theSiteAdminIsAnsweredAtOnceAlthoughManyRoomsStandEmpty() throws Exception {
    var nickname = new Nickname("Anna");
    for (int room = 0; room < ROOMS; room++) {
      rooms.open(nickname, Team.RED, Avatar.fallbackFor(nickname));
    }
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);
      Instant asked = Instant.now();

      siteAdmin.send("{\"type\":\"switchThinkingBots\",\"enabled\":true}");
      JsonNode settings = siteAdmin.nextMessageOfType("siteSettingsView");

      assertThat(settings.get("thinkingBotsEnabled").asBoolean()).isTrue();
      // It took more than ten seconds while every empty room read all catalogs.
      assertThat(Duration.between(asked, Instant.now())).isLessThan(Duration.ofSeconds(2));
    }
  }
}

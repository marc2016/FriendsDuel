package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.test-round.enabled=true",
      "friendsduel.limits.rooms-per-hour=2",
      "friendsduel.limits.registrations-per-hour=2",
      "friendsduel.limits.connections=2"
    })
class ServerLimitsAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void oneDeviceOpensNoMoreRoomsThanAllowedWhileAnotherStillCan() throws Exception {
    for (int room = 0; room < 2; room++) {
      try (var device = BrowserConnection.openForwardedFrom("203.0.113.50", port)) {
        device.openRoom("Anna");
      }
    }
    try (var device = BrowserConnection.openForwardedFrom("203.0.113.50", port);
        var other = BrowserConnection.openForwardedFrom("203.0.113.51", port)) {
      assertThat(device.openRoomSeeingView("Anna").get("message").asString())
          .contains("zu viele Räume");
      assertThat(other.openRoom("Ben")).hasSize(5);
    }
  }

  @Test
  void oneDeviceRegistersNoMoreAccountsThanAllowed() throws Exception {
    try (var device = BrowserConnection.openForwardedFrom("203.0.113.52", port)) {
      device.register("limit_a", "geheim12");
      device.register("limit_b", "geheim12");

      assertThat(device.register("limit_c", "geheim12").get("message").asString())
          .contains("zu viele Registrierungen");
    }
  }

  @Test
  void aConnectionTooManyIsClosedAtOnce() throws Exception {
    try (var first = BrowserConnection.openForwardedFrom("203.0.113.53", port);
        var second = BrowserConnection.openForwardedFrom("203.0.113.53", port);
        var third = BrowserConnection.openForwardedFrom("203.0.113.53", port)) {
      assertThat(first.openRoom("Ben")).hasSize(5);
      assertThat(second.openRoom("Anna")).hasSize(5);
      assertThatThrownBy(
              () -> {
                while (true) {
                  third.send("{\"type\":\"showGameCatalog\"}");
                  Thread.sleep(10);
                }
              })
          .isInstanceOf(Exception.class);
    }
  }

  @Test
  void aPlaylistTakesNoMoreThanFiftyGames() throws Exception {
    try (var anna = BrowserConnection.openForwardedFrom("203.0.113.54", port)) {
      anna.openRoom("Anna");
      String add = "{\"type\":\"addPlaylistEntry\",\"roundType\":\"testRound\",\"settings\":null}";
      JsonNode view = null;
      for (int entry = 0; entry < 50; entry++) {
        anna.send(add);
        view = anna.nextMessage();
      }
      assertThat(view.get("playlist")).hasSize(50);

      anna.send(add);

      assertThat(anna.nextMessage().get("message").asString())
          .isEqualTo("Mehr als 50 Spiele passen nicht in die Playlist.");
    }
  }
}

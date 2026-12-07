package de.friendsduel;

import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class TestRoundSwitchedOffAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void testRoundNotSwitchedOnInTheServerConfigurationIsMissingFromTheSelection() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      assertThat(offeredRoundTypesIn(anna.openRoomSeeingView("Anna"))).doesNotContain("testRound");
    }
  }

  @Test
  void aTestRoundAddedWhileSwitchedOffIsRejectedAsNotOfferedAndThePlaylistStaysUnchanged()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      anna.addTestRound(10);

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Dieser Rundentyp wird gerade nicht angeboten.");
      assertThat(currentViewOfRoom(code).get("playlist").isEmpty()).isTrue();
    }
  }

  private JsonNode currentViewOfRoom(String code) throws Exception {
    try (var spectator = BrowserConnection.open(port)) {
      return spectator.watchRoom(code);
    }
  }
}

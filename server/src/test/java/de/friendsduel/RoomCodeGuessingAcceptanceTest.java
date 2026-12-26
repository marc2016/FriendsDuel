package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoomCodeGuessingAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void whoTriesManyCodesHasToWaitWhileOthersStillFindTheRoom() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var guesser = BrowserConnection.openForwardedFrom("203.0.113.40", port);
        var ben = BrowserConnection.openForwardedFrom("203.0.113.41", port)) {
      String code = anna.openRoom("Anna");
      for (int attempt = 10; attempt < 30; attempt++) {
        guesser.findRoom("I" + attempt);
      }

      assertThat(guesser.findRoom(code).get("message").asString()).startsWith("Zu viele");
      assertThat(guesser.joinRoom(code, "Gast", "RED").get("type").asString())
          .isEqualTo("rejected");
      assertThat(ben.findRoom(code).get("type").asString()).isEqualTo("roomFound");
    }
  }
}

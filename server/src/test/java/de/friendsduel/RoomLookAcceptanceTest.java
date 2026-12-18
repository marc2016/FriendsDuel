package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoomLookAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void aNewRoomIsInPixelOnThePhonesTheTvAndTheJoinPage() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      assertThat(ben.joinRoom(code, "Ben", "BLUE").get("look").asString()).isEqualTo("pixel");
      assertThat(tv.watchRoom(code).get("look").asString()).isEqualTo("pixel");
      JsonNode found = visitor.findRoom(code);
      assertThat(found.get("type").asString()).isEqualTo("roomFound");
      assertThat(found.get("look").asString()).isEqualTo("pixel");
    }
  }

  @Test
  void theRoomAdminCanNoLongerChooseAnotherLookAndPixelStays() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();

      anna.setRoomLook("comic-pop");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Diese Nachricht verstehe ich nicht.");
      ben.expectNoFurtherMessage();
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("look").asString()).isEqualTo("pixel");
    }
  }
}

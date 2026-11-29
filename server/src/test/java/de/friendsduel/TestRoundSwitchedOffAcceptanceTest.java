package de.friendsduel;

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
      anna.openRoom("Anna");
      anna.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);

      assertThat(anna.nextMessage().get("roundTypes").findValuesAsString("id"))
          .doesNotContain("testRound");
    }
  }

  @Test
  void testRoundNotSwitchedOnCannotBeAddedToThePlaylist() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.send(
          """
          {"type":"addPlaylistEntry","roundType":"testRound","settings":{"points":10}}
          """);

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Diesen Rundentyp gibt es nicht.");
    }
  }
}

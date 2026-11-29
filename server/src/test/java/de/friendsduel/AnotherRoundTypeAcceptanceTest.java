package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.RoundType;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class AnotherRoundTypeAcceptanceTest {

  public record GuessingRoundSettings(int guesses) {}

  @TestConfiguration
  static class AnotherRoundTypeProvided {

    @Bean
    RoundType<GuessingRoundSettings> guessingRound() {
      return new RoundType<>() {
        @Override
        public String id() {
          return "guessingRound";
        }

        @Override
        public String name() {
          return "Schätzrunde";
        }

        @Override
        public GuessingRoundSettings defaultSettings() {
          return new GuessingRoundSettings(3);
        }

        @Override
        public Class<GuessingRoundSettings> settingsType() {
          return GuessingRoundSettings.class;
        }

        @Override
        public Record start(GuessingRoundSettings settings) {
          return settings;
        }
      };
    }
  }

  @LocalServerPort private int port;

  @Test
  void roomAdminCanTakeAnotherProvidedRoundTypeIntoThePlaylist() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);
      JsonNode selection = anna.nextMessage().get("roundTypes");
      assertThat(selection.findValuesAsString("name")).contains("Schätzrunde");

      anna.send(
          """
          {"type":"addPlaylistEntry","roundType":"guessingRound","settings":{"guesses":5}}
          """);

      JsonNode entry = anna.nextMessage().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("guessingRound");
      assertThat(entry.get("settings").get("guesses").asInt()).isEqualTo(5);
    }
  }
}

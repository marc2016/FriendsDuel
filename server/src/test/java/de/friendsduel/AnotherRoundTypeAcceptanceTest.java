package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import java.util.List;
import java.util.Map;
import java.util.Optional;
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
    RoundType<GuessingRoundSettings, GuessingRoundSettings> guessingRound() {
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
        public GameLevel level() {
          return GameLevel.BEGINNER;
        }

        @Override
        public RoundTypePresentation presentation() {
          return new RoundTypePresentation(
              "Eine Runde nur für Tests, in der die Plattform ihre Regeln zeigt.",
              List.of(
                  "Eine Runde nur für Tests beginnt.",
                  "Jeder spielt nach ihren Regeln.",
                  "Am Ende gibt es Punkte."),
              Lineup.EVERYONE,
              1);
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
        public Class<GuessingRoundSettings> stateType() {

          return GuessingRoundSettings.class;
        }

        @Override
        public GuessingRoundSettings start(GuessingRoundSettings settings, RoundStart start) {
          return settings;
        }

        @Override
        public RoundStep<GuessingRoundSettings> handle(
            GuessingRoundSettings state, RoundEvent event) {
          return RoundStep.withoutEffects(state);
        }

        @Override
        public boolean allows(GuessingRoundSettings state, Nickname player, RoundAction action) {
          return false;
        }

        @Override
        public Record viewFor(GuessingRoundSettings state, Viewer viewer) {
          return state;
        }

        @Override
        public Optional<TimeLimit> timeLimit(GuessingRoundSettings state) {
          return Optional.empty();
        }

        @Override
        public Optional<Map<Team, Integer>> pointsOnceOver(GuessingRoundSettings state) {
          return Optional.empty();
        }
      };
    }
  }

  @LocalServerPort private int port;

  @Test
  void roomAdminCanTakeAnotherProvidedRoundTypeIntoThePlaylist() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode selection = anna.openRoomSeeingView("Anna").get("roundTypes");
      assertThat(selection.findValuesAsString("name")).contains("Schätzrunde");

      anna.addPlaylistEntry("guessingRound", "{\"guesses\":5}");

      JsonNode entry = anna.nextMessage().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("guessingRound");
      assertThat(entry.get("settings").get("guesses").asInt()).isEqualTo(5);
    }
  }
}

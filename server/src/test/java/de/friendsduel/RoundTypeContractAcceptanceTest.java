package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEffect.ForTeam;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoundTypeContractAcceptanceTest {

  private static final Duration TIME_TO_GUESS = Duration.ofSeconds(10);
  private static final String SOLUTION = "Kölner Dom";
  private static final int POINTS_OF_SOLUTION = 4711;
  private static final String HINT_FOR_RED = "Tipp nur für Rot";

  public record SecretRoundSettings() {}

  record SecretRound(
      Nickname guesser,
      Map<Team, Nickname> firstOfTeam,
      Instant deadline,
      String solution,
      int points,
      boolean revealed) {

    SecretRound withTurnOf(Nickname nextGuesser, Instant nextDeadline) {
      return new SecretRound(nextGuesser, firstOfTeam, nextDeadline, solution, points, false);
    }

    SecretRound withSolutionRevealed() {
      return new SecretRound(guesser, firstOfTeam, deadline, solution, points, true);
    }
  }

  public record SolutionRevealed(String solution) {}

  public record CheerForTeam(String hint) {}

  public record SecretRoundView(
      String guesser, String solution, Integer points, String hintForOwnTeam) {}

  @TestConfiguration
  static class SecretRoundProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }

    @Bean
    RoundType<SecretRoundSettings, SecretRound> secretRound() {
      return new RoundType<>() {
        @Override
        public String id() {
          return "secretRound";
        }

        @Override
        public String name() {
          return "Geheimrunde";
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
        public SecretRoundSettings defaultSettings() {
          return new SecretRoundSettings();
        }

        @Override
        public Class<SecretRoundSettings> settingsType() {
          return SecretRoundSettings.class;
        }

        @Override
        public Class<SecretRound> stateType() {
          return SecretRound.class;
        }

        @Override
        public SecretRound start(SecretRoundSettings settings, RoundStart start) {
          Map<Team, Nickname> firstOfTeam =
              Map.of(
                  Team.RED, start.teams().get(Team.RED).getFirst(),
                  Team.BLUE, start.teams().get(Team.BLUE).getFirst());
          return new SecretRound(
              firstOfTeam.get(Team.RED),
              firstOfTeam,
              start.at().plus(TIME_TO_GUESS),
              SOLUTION,
              POINTS_OF_SOLUTION,
              false);
        }

        @Override
        public RoundStep<SecretRound> handle(SecretRound state, RoundEvent event) {
          return switch (event) {
            case PlayerActed acted ->
                new RoundStep<>(
                    state.withSolutionRevealed(),
                    List.of(
                        new ForEveryone(new SolutionRevealed(state.solution())),
                        new ForTeam(Team.RED, new CheerForTeam(HINT_FOR_RED))));
            case TimeUp timeUp ->
                RoundStep.withoutEffects(
                    state.withTurnOf(
                        state.firstOfTeam().get(Team.BLUE), state.deadline().plus(TIME_TO_GUESS)));
            case WakeUp wakeUp -> RoundStep.withoutEffects(state);
            case PlayerLeft left -> RoundStep.withoutEffects(state);
          };
        }

        @Override
        public boolean allows(SecretRound state, Nickname player, RoundAction action) {
          return !state.revealed() && state.guesser().equals(player);
        }

        @Override
        public Record viewFor(SecretRound state, Viewer viewer) {
          return new SecretRoundView(
              state.guesser().value(),
              state.revealed() ? state.solution() : null,
              state.revealed() ? state.points() : null,
              viewer instanceof Viewer.Player player && player.team() == Team.RED
                  ? HINT_FOR_RED
                  : null);
        }

        @Override
        public Optional<TimeLimit> timeLimit(SecretRound state) {
          return state.revealed()
              ? Optional.empty()
              : Optional.of(new TimeLimit(state.deadline().minus(TIME_TO_GUESS), state.deadline()));
        }

        @Override
        public Optional<Map<Team, Integer>> pointsOnceOver(SecretRound state) {
          return state.revealed() ? Optional.of(Map.of()) : Optional.empty();
        }
      };
    }
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @Test
  void whenThePlayerWhoseTimeRunsDoesNotActTheRoundGoesOnAsTheRoundTypeProvides() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);

      time.advanceBy(TIME_TO_GUESS);

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(contentOf(view).get("guesser").asString()).isEqualTo("Ben");
      }
    }
  }

  @Test
  void actionOfAPlayerWhomTheRoundTypeAllowsNoActionRightNowIsNotCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);

      ben.buzz();

      JsonNode reply = ben.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das ist gerade nicht erlaubt.");
      anna.buzz();
      assertThat(contentOf(anna.nextMessage()).get("solution").asString()).isEqualTo(SOLUTION);
    }
  }

  @Test
  void neitherAPlayerNorTheRoomAdminReceivesTheHiddenSolutionOrItsPoints() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);
      time.advanceBy(TIME_TO_GUESS);
      anna.nextMessage();
      ben.nextMessage();

      for (var device : new BrowserConnection[] {anna, ben}) {
        assertThat(String.join("\n", device.everythingReceived()))
            .doesNotContain(SOLUTION)
            .doesNotContain(String.valueOf(POINTS_OF_SOLUTION));
      }
    }
  }

  @Test
  void whenTheRoundTypeRevealsTheHiddenContentAllParticipantsSeeItWithTheSameChange()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);

      anna.buzz();

      for (JsonNode view : new JsonNode[] {anna.nextMessage(), ben.nextMessage()}) {
        assertThat(contentOf(view).get("solution").asString()).isEqualTo(SOLUTION);
        assertThat(contentOf(view).get("points").asInt()).isEqualTo(POINTS_OF_SOLUTION);
      }
    }
  }

  @Test
  void contentTheRoundTypeShowsOnlyToOneTeamReachesNoDeviceOfTheOtherTeam() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.buzz();

      JsonNode viewOfAnna = anna.nextMessage();
      ben.nextMessage();

      assertThat(contentOf(viewOfAnna).get("hintForOwnTeam").asString()).isEqualTo(HINT_FOR_RED);
      assertThat(String.join("\n", ben.everythingReceived())).doesNotContain(HINT_FOR_RED);
    }
  }

  @Test
  void effectForEveryoneReachesAllDevicesAfterTheViewAndATeamOnlyEffectNoDeviceOfTheOtherTeam()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);

      anna.buzz();

      assertThat(anna.nextMessage().get("type").asString()).isEqualTo("roomView");
      assertThat(anna.nextMessage().get("effect").get("solution").asString()).isEqualTo(SOLUTION);
      assertThat(anna.nextMessage().get("effect").get("hint").asString()).isEqualTo(HINT_FOR_RED);
      assertThat(ben.nextMessage().get("type").asString()).isEqualTo("roomView");
      assertThat(ben.nextMessage().get("effect").get("solution").asString()).isEqualTo(SOLUTION);
      cleo.joinRoom(code, "Cleo", "BLUE");
      ben.nextView();
      assertThat(String.join("\n", ben.everythingReceived())).doesNotContain(HINT_FOR_RED);
    }
  }

  @Test
  void contentTheRoundTypeShowsOnlyToOneTeamDoesNotAppearOnAScreen() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = startSecretRoundOfAnnaInRedAndBenInBlue(anna, ben);
      screen.watchRoom(code);

      anna.buzz();

      assertThat(contentOf(screen.nextMessage()).get("solution").asString()).isEqualTo(SOLUTION);
      assertThat(screen.nextMessage().get("effect").get("solution").asString()).isEqualTo(SOLUTION);
      screen.nextMessageOfType("eveningFinished");
      assertThat(screen.findRoom(code).get("type").asString()).isEqualTo("roomFound");
      assertThat(String.join("\n", screen.everythingReceived())).doesNotContain(HINT_FOR_RED);
    }
  }

  private static String startSecretRoundOfAnnaInRedAndBenInBlue(
      BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextMessage();
    anna.addPlaylistEntry("secretRound", "{}");
    anna.nextMessage();
    ben.nextMessage();
    anna.startEveningPastTheCard();
    anna.nextMessageOfType("roundStarted");
    ben.nextMessageOfType("roundStarted");
    return code;
  }

  private static JsonNode contentOf(JsonNode view) {
    return view.get("match").get("round").get("content");
  }
}

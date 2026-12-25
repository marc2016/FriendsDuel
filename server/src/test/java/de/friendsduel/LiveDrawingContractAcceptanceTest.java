package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RoomStore;
import de.friendsduel.room.SavedRoom;
import de.friendsduel.room.Team;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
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
class LiveDrawingContractAcceptanceTest {

  public record SketchRoundSettings() {}

  public record SketchRound(List<String> pieces, List<String> answers) {

    SketchRound withPiece(String piece) {
      var more = new ArrayList<>(pieces);
      more.add(piece);
      return new SketchRound(List.copyOf(more), answers);
    }

    SketchRound withAnswer(String answer) {
      var more = new ArrayList<>(answers);
      more.add(answer);
      return new SketchRound(pieces, List.copyOf(more));
    }
  }

  public record Sketched(String piece) {}

  public record SketchRoundView(List<String> pieces, List<String> answers) {}

  @TestConfiguration
  static class SketchRoundProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }

    @Bean
    RoundType<SketchRoundSettings, SketchRound> sketchRound() {
      return new RoundType<>() {
        @Override
        public String id() {
          return "sketchRound";
        }

        @Override
        public String name() {
          return "Skizzenrunde";
        }

        @Override
        public GameLevel level() {
          return GameLevel.BEGINNER;
        }

        @Override
        public RoundTypePresentation presentation() {
          return new RoundTypePresentation(
              "Eine Runde nur für Tests, in der die Plattform das Zeichnen zeigt.",
              List.of(
                  "Eine Runde nur für Tests beginnt.",
                  "Jeder spielt nach ihren Regeln.",
                  "Am Ende gibt es Punkte."),
              Lineup.EVERYONE,
              5);
        }

        @Override
        public SketchRoundSettings defaultSettings() {
          return new SketchRoundSettings();
        }

        @Override
        public Class<SketchRoundSettings> settingsType() {
          return SketchRoundSettings.class;
        }

        @Override
        public Class<SketchRound> stateType() {
          return SketchRound.class;
        }

        @Override
        public SketchRound start(SketchRoundSettings settings, RoundStart start) {
          return new SketchRound(List.of(), List.of());
        }

        @Override
        public RoundStep<SketchRound> handle(SketchRound state, RoundEvent event) {
          if (event instanceof PlayerActed acted && acted.action() == RoundAction.DRAW) {
            String piece = acted.input().text();
            return RoundStep.light(
                state.withPiece(piece), List.of(new ForEveryone(new Sketched(piece))));
          }
          if (event instanceof PlayerActed acted) {
            return RoundStep.withoutEffects(state.withAnswer(acted.input().text()));
          }
          return RoundStep.withoutEffects(state);
        }

        @Override
        public boolean allows(SketchRound state, Nickname player, RoundAction action) {
          return action == RoundAction.DRAW || action == RoundAction.ANSWER;
        }

        @Override
        public Record viewFor(SketchRound state, Viewer viewer) {
          return new SketchRoundView(state.pieces(), state.answers());
        }

        @Override
        public Optional<TimeLimit> timeLimit(SketchRound state) {
          return Optional.empty();
        }

        @Override
        public Optional<Map<Team, Integer>> pointsOnceOver(SketchRound state) {
          return Optional.empty();
        }
      };
    }
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
  @Autowired private RoomStore store;

  @Test
  void aLightStepReachesEveryDeviceAsAnEffectWithoutANewView() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSketchRoundOfAnnaInRedAndBenInBlue(anna, ben);

      anna.actInRound("DRAW", "1:0:0a0b", null);

      for (BrowserConnection device : List.of(anna, ben)) {
        JsonNode effect = device.nextMessage();
        assertThat(effect.get("type").asString()).isEqualTo("roundEffect");
        assertThat(effect.get("roundType").asString()).isEqualTo("sketchRound");
        assertThat(effect.get("effect").get("piece").asString()).isEqualTo("1:0:0a0b");
        device.expectNoFurtherMessage();
      }
    }
  }

  @Test
  void theNextViewContainsWhatTheLightStepsChanged() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSketchRoundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.actInRound("DRAW", "1:0:0a0b", null);
      anna.actInRound("DRAW", "1:0:0c0d", null);
      ben.nextMessage();
      ben.nextMessage();

      ben.actInRound("ANSWER", "Haus", null);

      JsonNode content = ben.nextView().get("match").get("round").get("content");
      assertThat(content.get("pieces").values())
          .extracting(JsonNode::asString)
          .containsExactly("1:0:0a0b", "1:0:0c0d");
      assertThat(content.get("answers").get(0).asString()).isEqualTo("Haus");
    }
  }

  @Test
  void aDrawingInputMayBe2000CharactersLongWhileOtherInputsStayAt200() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startSketchRoundOfAnnaInRedAndBenInBlue(anna, ben);

      anna.actInRound("DRAW", "a".repeat(2000), null);
      assertThat(anna.nextMessage().get("type").asString()).isEqualTo("roundEffect");
      anna.actInRound("DRAW", "a".repeat(2001), null);
      JsonNode tooLongDrawing = anna.nextMessageOfType("rejected");
      anna.actInRound("ANSWER", "a".repeat(201), null);
      JsonNode tooLongAnswer = anna.nextMessageOfType("rejected");

      assertThat(tooLongDrawing.get("message").asString()).isEqualTo("Die Eingabe ist zu lang.");
      assertThat(tooLongAnswer.get("message").asString()).isEqualTo("Die Eingabe ist zu lang.");
    }
  }

  @Test
  void aLightStepIsSavedTwoSecondsLaterAndNotAtOnce() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = startSketchRoundOfAnnaInRedAndBenInBlue(anna, ben);
      Instant savedAtStart = savedAt(code);
      time.advanceBy(Duration.ofSeconds(1));

      anna.actInRound("DRAW", "1:0:0a0b", null);
      anna.nextMessage();
      Instant drawnAt = time.instant();
      assertThat(savedAt(code)).isEqualTo(savedAtStart);
      time.advanceBy(Duration.ofSeconds(1));
      anna.actInRound("DRAW", "1:0:0c0d", null);
      anna.nextMessage();
      assertThat(savedAt(code)).isEqualTo(savedAtStart);

      time.advanceBy(Duration.ofSeconds(1));

      assertThat(savedAt(code)).isEqualTo(drawnAt.plusSeconds(2));
      assertThat(savedPiecesOf(code)).containsExactly("1:0:0a0b", "1:0:0c0d");
    }
  }

  @Test
  void aNormalStepSavesWhatLightStepsChangedBefore() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = startSketchRoundOfAnnaInRedAndBenInBlue(anna, ben);
      anna.actInRound("DRAW", "1:0:0a0b", null);
      ben.nextMessage();

      ben.actInRound("ANSWER", "Haus", null);
      ben.nextView();

      assertThat(savedPiecesOf(code)).containsExactly("1:0:0a0b");
    }
  }

  private Instant savedAt(String code) {
    return savedRoom(code).savedAt();
  }

  private List<String> savedPiecesOf(String code) {
    return ((SketchRound) savedRoom(code).room().match().round().state()).pieces();
  }

  private SavedRoom savedRoom(String code) {
    return store.all().stream()
        .filter(saved -> saved.room().code().equals(code))
        .findFirst()
        .orElseThrow();
  }

  private static String startSketchRoundOfAnnaInRedAndBenInBlue(
      BrowserConnection anna, BrowserConnection ben) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextView();
    anna.addPlaylistEntry("sketchRound");
    skipViews(1, anna, ben);
    anna.startEveningPastTheCard();
    anna.nextMessageOfType("roundStarted");
    ben.nextMessageOfType("roundStarted");
    anna.skipEverythingSoFar();
    ben.skipEverythingSoFar();
    return code;
  }
}

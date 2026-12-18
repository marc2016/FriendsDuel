package de.friendsduel.round.drawingguess;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.drawing.DrawingPack;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingCleared;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingGuessed;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingSolved;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingStroked;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingUnsolved;
import de.friendsduel.round.drawingguess.DrawingGuessView.DrawingGuessEntry;
import de.friendsduel.round.drawingguess.DrawingGuessView.DrawingGuessPhase;
import de.friendsduel.round.drawingguess.DrawingGuessView.DrawingGuessResult;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class DrawingGuessRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant T0 = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname EMIL = new Nickname("Emil");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN, EMIL), Team.BLUE, List.of(CARLA, DIRK));
  private static final DrawingGuessSettings DEFAULTS =
      new DrawingGuessSettings(2, null, null, 80, 30, 10);

  private final PlannedDrawingCatalog catalog = new PlannedDrawingCatalog();
  private final DrawingGuessRoundType type = new DrawingGuessRoundType(catalog);

  private DrawingGuess started(DrawingGuessSettings settings, Map<Team, List<Nickname>> teams) {
    catalog.offers(
        Terms.LEUCHTTURM,
        Terms.KATZE,
        Terms.APFEL,
        Terms.BIRNE,
        Terms.KAKTUS,
        Terms.SCHAF,
        Terms.HUND,
        Terms.DRACHE);
    return type.start(settings, new RoundStart(teams, T0, 1));
  }

  private DrawingGuess started() {
    return started(DEFAULTS, TEAMS);
  }

  private RoundStep<DrawingGuess> act(
      DrawingGuess state, Nickname player, RoundAction action, String text, Integer choice, int s) {
    RoundInput input = new RoundInput(text, choice);
    assertThat(type.allows(state, player, action)).isTrue();
    type.checkInput(state, player, action, input);
    return type.handle(state, new PlayerActed(player, action, input, T0.plusSeconds(s)));
  }

  private DrawingGuess drawingByAnna() {
    return act(started(), ANNA, RoundAction.DRAW, null, DrawingGuessRoundType.GO, 2).state();
  }

  private DrawingGuessView view(DrawingGuess state, Viewer viewer) {
    return (DrawingGuessView) type.viewFor(state, viewer);
  }

  private static List<Record> contents(RoundStep<?> step) {
    return step.effects().stream().map(RoundEffect::content).toList();
  }

  @Test
  void isOfferedWhileTheCatalogHasAPackWithTerms() {
    catalog.names(new DrawingPack("tiere", "Tiere", 0));
    assertThat(type.offered()).isFalse();
    catalog.names(new DrawingPack("tiere", "Tiere", 3));
    assertThat(type.offered()).isTrue();
  }

  @Test
  void aNewEntryHas2PicturesPerTeam80Seconds30ForTheOwnTeamAnd10Points() {
    assertThat(type.defaultSettings()).isEqualTo(DEFAULTS);
  }

  @Test
  void settingsOutsideTheirLimitsAreRejectedWithTheReason() {
    assertThatThrownBy(() -> new DrawingGuessSettings(2, null, null, 80, 71, 10))
        .isInstanceOf(RejectionException.class)
        .hasMessage(
            "Die Zeit nur fürs eigene Team muss mindestens 10 Sekunden kürzer sein als die Zeit"
                + " zum Zeichnen.");
    assertThatThrownBy(() -> new DrawingGuessSettings(6, null, null, 80, 30, 10))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new DrawingGuessSettings(2, null, "extrem", 80, 30, 10))
        .isInstanceOf(RejectionException.class);
    new DrawingGuessSettings(2, null, null, 80, 70, 10);
  }

  @Test
  void anUnknownPackIsRejected() {
    catalog.names(new DrawingPack("tiere", "Tiere", 3));

    assertThatThrownBy(
            () -> type.checkSettings(new DrawingGuessSettings(2, "kochen", null, 80, 30, 10)))
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
  }

  @Test
  void picksTermsAndSparesInOneGoAndMarksThemAllAsDrawn() {
    DrawingGuess round = started(new DrawingGuessSettings(2, "tiere", "leicht", 80, 30, 10), TEAMS);

    assertThat(catalog.pickedPack).contains("tiere");
    assertThat(catalog.pickedDifficulty).contains("leicht");
    assertThat(catalog.pickedCount).isEqualTo(8);
    assertThat(catalog.markedAsDrawn).hasSize(8);
    assertThat(round.pictures()).hasSize(4);
    assertThat(round.spares()).hasSize(4);
  }

  @Test
  void picturesAlternateBetweenTheTeamsStartingWithRedAndGoRoundWithinATeam() {
    DrawingGuess round = started();
    List<String> drawers = new java.util.ArrayList<>();
    int second = 0;
    while (!(round.phase() instanceof PicturePhase.Over)) {
      drawers.add(round.drawer().value());
      round = type.handle(round, new TimeUp(T0.plusSeconds(second += 10))).state();
    }

    assertThat(drawers.stream().distinct()).containsExactly("Anna", "Carla", "Ben", "Dirk");
  }

  @Test
  void aTeamWithoutPlayersDrawsNothingAndTheOtherTeamStillPlays() {
    DrawingGuess round =
        started(DEFAULTS, Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of()));

    assertThat(round.pictures()).extracting(Picture::team).containsOnly(Team.RED).hasSize(2);
  }

  @Test
  void withTooFewTermsOnlyThatManyPicturesArePlayedAndNoSwapIsOffered() {
    catalog.offers(Terms.LEUCHTTURM, Terms.KATZE, Terms.APFEL);
    DrawingGuess round = type.start(DEFAULTS, new RoundStart(TEAMS, T0, 1));

    assertThat(round.pictures()).extracting(Picture::team)
        .containsExactly(Team.RED, Team.BLUE, Team.RED);
    assertThat(view(round, new Viewer.Player(ANNA, Team.RED)).canSwap()).isFalse();
  }

  @Test
  void withoutTermsTheRoundIsOverAtOnceWithoutPoints() {
    DrawingGuess round = type.start(DEFAULTS, new RoundStart(TEAMS, T0, 1));

    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void onlyTheDrawerSeesTheTermWhileTheDrawingRuns() {
    DrawingGuess round = drawingByAnna();

    assertThat(view(round, new Viewer.Player(ANNA, Team.RED)).term())
        .isEqualTo("Leuchtturm");
    for (Viewer viewer :
        List.of(
            new Viewer.Player(BEN, Team.RED),
            new Viewer.Player(CARLA, Team.BLUE),
            new Viewer.Spectator())) {
      String json = JSON.writeValueAsString(view(round, viewer));
      assertThat(json).doesNotContain("Leuchtt").doesNotContain("Katze").doesNotContain("Turm");
    }
  }

  @Test
  void theDrawerMaySwapTheTermOnceDuringThePreparation() {
    DrawingGuess round = started();
    Viewer anna = new Viewer.Player(ANNA, Team.RED);
    assertThat(view(round, anna).canSwap()).isTrue();

    round = act(round, ANNA, RoundAction.DRAW, null, DrawingGuessRoundType.SWAP, 1).state();

    assertThat(view(round, anna).term()).isEqualTo("Kaktus");
    assertThat(view(round, anna).canSwap()).isFalse();
    DrawingGuess swapped = round;
    assertThatThrownBy(
            () ->
                type.checkInput(
                    swapped,
                    ANNA,
                    RoundAction.DRAW,
                    new RoundInput(null, DrawingGuessRoundType.SWAP)))
        .hasMessage("Es gibt keinen anderen Begriff mehr.");
  }

  @Test
  void aStrokeIsALightStepWhoseEffectCarriesThePiece() {
    RoundStep<DrawingGuess> step = act(drawingByAnna(), ANNA, RoundAction.DRAW, "1:2:0a0b", null, 3);

    assertThat(step.light()).isTrue();
    assertThat(contents(step)).containsExactly(new DrawingStroked(1, "1:2:0a0b"));
    assertThat(view(step.state(), new Viewer.Spectator()).strokes())
        .containsExactly("1:2:0a0b");
  }

  @Test
  void clearingEmptiesTheSheetInANormalStep() {
    DrawingGuess round = act(drawingByAnna(), ANNA, RoundAction.DRAW, "1:2:0a0b", null, 3).state();

    RoundStep<DrawingGuess> step =
        act(round, ANNA, RoundAction.DRAW, null, DrawingGuessRoundType.CLEAR, 4);

    assertThat(step.light()).isFalse();
    assertThat(contents(step)).containsExactly(new DrawingCleared());
    assertThat(step.state().sheet().strokes()).isEmpty();
  }

  @Test
  void onlyTheDrawerDrawsAndOnlyWhilePreparingOrDrawing() {
    DrawingGuess round = drawingByAnna();

    assertThat(type.allows(round, BEN, RoundAction.DRAW)).isFalse();
    assertThat(type.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
    DrawingGuess revealing = type.handle(round, new TimeUp(T0.plusSeconds(82))).state();
    assertThat(type.allows(revealing, ANNA, RoundAction.DRAW)).isFalse();
  }

  @Test
  void firstOnlyTheOwnTeamGuessesThenTheOtherTeamMaySteal() {
    DrawingGuess round = drawingByAnna();

    assertThat(type.allows(round, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(type.allows(round, CARLA, RoundAction.ANSWER)).isFalse();
    assertThat(type.wakeUpAt(round)).contains(T0.plusSeconds(32));
    assertThat(view(round, new Viewer.Player(CARLA, Team.BLUE)).stealAtRemainingSeconds())
        .isEqualTo(50);

    round = type.handle(round, new WakeUp(T0.plusSeconds(32))).state();

    assertThat(type.allows(round, CARLA, RoundAction.ANSWER)).isTrue();
    assertThat(type.wakeUpAt(round)).isEmpty();
  }

  @Test
  void aDrawerAloneInTheTeamLetsTheOtherTeamGuessAtOnce() {
    DrawingGuess round =
        started(DEFAULTS, Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA, DIRK)));
    round = act(round, ANNA, RoundAction.DRAW, null, DrawingGuessRoundType.GO, 1).state();

    assertThat(type.allows(round, CARLA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void wrongAndNearGuessesGoIntoTheHistoryANearOneWithoutItsTextForOthers() {
    DrawingGuess round = drawingByAnna();
    round = act(round, BEN, RoundAction.ANSWER, "Haus", null, 5).state();
    RoundStep<DrawingGuess> near = act(round, EMIL, RoundAction.ANSWER, "Rakete", null, 6);

    assertThat(contents(near)).containsExactly(new DrawingGuessed("Emil", Team.RED, null, true));
    DrawingGuessView forBen = view(near.state(), new Viewer.Player(BEN, Team.RED));
    assertThat(forBen.guesses())
        .containsExactly(
            new DrawingGuessEntry("Ben", Team.RED, "Haus", false),
            new DrawingGuessEntry("Emil", Team.RED, null, true));
    assertThat(forBen.ownNearGuesses()).isEmpty();
    assertThat(JSON.writeValueAsString(forBen)).doesNotContain("Rakete");
    assertThat(view(near.state(), new Viewer.Player(EMIL, Team.RED)).ownNearGuesses())
        .containsExactly("Rakete");
  }

  @Test
  void theOwnTeamGuessingRightAfter20SecondsGets8PointsAndTheRevealShowsTheTerm() {
    DrawingGuess round = drawingByAnna();

    RoundStep<DrawingGuess> step = act(round, BEN, RoundAction.ANSWER, "Leuchtturm", null, 22);

    assertThat(contents(step))
        .containsExactly(new DrawingSolved("Ben", Team.RED, Team.RED, 8, "Leuchtturm"));
    DrawingGuessView view = view(step.state(), new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(DrawingGuessPhase.REVEALING);
    assertThat(view.term()).isEqualTo("Leuchtturm");
    assertThat(view.result()).isEqualTo(new DrawingGuessResult("Ben", Team.RED, 8));
    assertThat(view.redPoints()).isEqualTo(8);
    assertThat(type.allows(step.state(), CARLA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void stealingAfter50SecondsGivesTheOtherTeam4Points() {
    DrawingGuess round = type.handle(drawingByAnna(), new WakeUp(T0.plusSeconds(32))).state();

    RoundStep<DrawingGuess> step = act(round, CARLA, RoundAction.ANSWER, "leuchtturm", null, 52);

    assertThat(step.state().points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 4));
  }

  @Test
  void whenTheTimeRunsOutNobodyScoresAndTheNextPictureFollowsAfterTheReveal() {
    RoundStep<DrawingGuess> unsolved = type.handle(drawingByAnna(), new TimeUp(T0.plusSeconds(82)));

    assertThat(contents(unsolved)).containsExactly(new DrawingUnsolved(Team.RED, "Leuchtturm"));
    assertThat(type.timeLimit(unsolved.state()).orElseThrow().end())
        .isEqualTo(T0.plusSeconds(88));
    DrawingGuess next = type.handle(unsolved.state(), new TimeUp(T0.plusSeconds(88))).state();
    assertThat(next.drawer()).isEqualTo(CARLA);
    assertThat(next.sheet().strokes()).isEmpty();
    assertThat(next.guesses()).isEmpty();
  }

  @Test
  void theRoundAddsUpThePointsOfAllPictures() {
    DrawingGuess round = drawingByAnna();
    round = act(round, BEN, RoundAction.ANSWER, "Leuchtturm", null, 22).state();
    round = type.handle(round, new TimeUp(T0.plusSeconds(28))).state();
    round = act(round, CARLA, RoundAction.DRAW, null, DrawingGuessRoundType.GO, 28).state();
    round = type.handle(round, new WakeUp(T0.plusSeconds(58))).state();
    round = act(round, ANNA, RoundAction.ANSWER, "Katze", null, 78).state();
    round = type.handle(round, new TimeUp(T0.plusSeconds(84))).state();
    round = type.handle(round, new TimeUp(T0.plusSeconds(92))).state();
    round = type.handle(round, new TimeUp(T0.plusSeconds(172))).state();
    round = type.handle(round, new TimeUp(T0.plusSeconds(178))).state();
    round = act(round, DIRK, RoundAction.DRAW, null, DrawingGuessRoundType.GO, 178).state();
    round = act(round, CARLA, RoundAction.ANSWER, "Birne", null, 218).state();
    assertThat(type.pointsOnceOver(round)).isEmpty();
    round = type.handle(round, new TimeUp(T0.plusSeconds(224))).state();

    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 12, Team.BLUE, 5));
  }

  @Test
  void whenTheDrawerLeavesThePictureEndsUnsolved() {
    RoundStep<DrawingGuess> step =
        type.handle(drawingByAnna(), new PlayerLeft(ANNA, T0.plusSeconds(10)));

    assertThat(step.state().phase()).isInstanceOf(PicturePhase.Revealing.class);
    assertThat(contents(step)).containsExactly(new DrawingUnsolved(Team.RED, "Leuchtturm"));
  }

  @Test
  void whenTheLastTeammateLeavesTheOtherTeamMayStealAtOnce() {
    DrawingGuess round =
        started(DEFAULTS, Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)));
    round = act(round, ANNA, RoundAction.DRAW, null, DrawingGuessRoundType.GO, 1).state();

    round = type.handle(round, new PlayerLeft(BEN, T0.plusSeconds(5))).state();

    assertThat(type.allows(round, CARLA, RoundAction.ANSWER)).isTrue();
    assertThat(type.allows(round, BEN, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void aGuessLongerThan40CharactersIsRejected() {
    DrawingGuess round = drawingByAnna();

    assertThatThrownBy(
            () ->
                type.checkInput(
                    round, BEN, RoundAction.ANSWER, new RoundInput("a".repeat(41), null)))
        .hasMessage("Der Tipp ist zu lang.");
  }

  @Test
  void theStateSurvivesBeingSavedAndReadAgain() {
    DrawingGuess round = act(drawingByAnna(), ANNA, RoundAction.DRAW, "1:2:0a0b", null, 3).state();
    round = act(round, EMIL, RoundAction.ANSWER, "Rakete", null, 6).state();

    DrawingGuess readBack = JSON.readValue(JSON.writeValueAsString(round), DrawingGuess.class);

    assertThat(readBack).isEqualTo(round);
    assertThat(type.timeLimit(readBack)).isEqualTo(Optional.of(type.timeLimit(round).orElseThrow()));
  }
}

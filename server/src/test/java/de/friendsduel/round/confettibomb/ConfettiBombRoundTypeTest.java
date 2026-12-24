package de.friendsduel.round.confettibomb;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.BombDefused;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.BombWentOff;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.FaultMade;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.ModuleSolved;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Defusing;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Over;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Review;
import de.friendsduel.round.confettibomb.Puzzle.HoldButton;
import de.friendsduel.round.confettibomb.Puzzle.Lights;
import de.friendsduel.round.confettibomb.Puzzle.Symbols;
import de.friendsduel.round.confettibomb.Puzzle.Wires;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class ConfettiBombRoundTypeTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final ConfettiBombSettings SETTINGS = new ConfettiBombSettings(4, 4, 10);
  private static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final Map<Team, List<Nickname>> TWO =
      Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA));

  private static final Wires WIRES =
      new Wires(
          List.of(
              BombColour.RED, BombColour.BLUE, BombColour.YELLOW, BombColour.RED, BombColour.WHITE),
          "K7-42",
          List.of(
              new WireRule(WireRule.Condition.NONE, BombColour.RED, WireRule.Cut.FIRST),
              new WireRule(WireRule.Condition.MORE_THAN_ONE, BombColour.RED, WireRule.Cut.SECOND),
              new WireRule(WireRule.Condition.NUMBER_EVEN, null, WireRule.Cut.THIRD),
              new WireRule(WireRule.Condition.TOP_IS, BombColour.RED, WireRule.Cut.LAST),
              new WireRule(WireRule.Condition.OTHERWISE, null, WireRule.Cut.FOURTH)));
  private static final Symbols SYMBOLS =
      new Symbols(
          List.of(BombGlyph.CAT, BombGlyph.OWL, BombGlyph.KEY, BombGlyph.SUN),
          List.of(
              new Symbols.NumberedGlyph(BombGlyph.CAT, 48),
              new Symbols.NumberedGlyph(BombGlyph.FISH, 5),
              new Symbols.NumberedGlyph(BombGlyph.OWL, 12),
              new Symbols.NumberedGlyph(BombGlyph.KEY, 77),
              new Symbols.NumberedGlyph(BombGlyph.SUN, 31)),
          List.of());

  /** Lamp 4 and word 2: let go at a 6. */
  private static final HoldButton BUTTON =
      new HoldButton(
          "PARTY",
          BombColour.BLUE,
          List.of(
              new HoldButton.LampNumber(BombColour.RED, 1),
              new HoldButton.LampNumber(BombColour.BLUE, 4)),
          List.of(new HoldButton.WordNumber("TADA", 3), new HoldButton.WordNumber("PARTY", 2)),
          null);

  private static final Lights LIGHTS =
      new Lights(
          List.of(BombColour.RED, BombColour.BLUE, BombColour.RED),
          List.of(
              new Lights.LightRule(BombColour.RED, true, BombColour.GREEN),
              new Lights.LightRule(BombColour.RED, false, BombColour.WHITE),
              new Lights.LightRule(BombColour.BLUE, true, BombColour.YELLOW),
              new Lights.LightRule(BombColour.BLUE, false, BombColour.PURPLE)),
          0);

  private final ConfettiBombRoundType bomb = new ConfettiBombRoundType();

  private static Instant at(double seconds) {
    return START.plusMillis(Math.round(seconds * 1000));
  }

  /** Anna is at the bomb; Ben, Carla and Dirk have the manual. Carla is next with the wires. */
  private static ConfettiBomb with(Puzzle puzzle) {
    return new ConfettiBomb(
        SETTINGS,
        FOUR,
        Set.of(),
        List.of(module(puzzle, ANNA, BEN, CARLA, DIRK), module(WIRES, CARLA, ANNA, BEN, DIRK)),
        0,
        0,
        new TimeLimit(START, at(240)),
        new Defusing());
  }

  private static BombModule module(Puzzle puzzle, Nickname operator, Nickname... readers) {
    return new BombModule(
        puzzle,
        operator,
        IntStream.range(0, puzzle.entries()).mapToObj(i -> readers[i % readers.length]).toList(),
        0);
  }

  private RoundStep<ConfettiBomb> act(
      ConfettiBomb round, String move, @Nullable Integer choice, double seconds) {
    return act(round, new RoundInput(move, choice), seconds);
  }

  private RoundStep<ConfettiBomb> act(ConfettiBomb round, RoundInput input, double seconds) {
    Nickname operator = round.current().operator();
    bomb.checkInput(round, operator, RoundAction.SUGGEST, input);
    return bomb.handle(round, new PlayerActed(operator, RoundAction.SUGGEST, input, at(seconds)));
  }

  private ConfettiBombView seenBy(ConfettiBomb round, Nickname player) {
    return bomb.viewFor(round, new Viewer.Player(player, Team.RED));
  }

  private ConfettiBombView onTheMainScreen(ConfettiBomb round) {
    return bomb.viewFor(round, new Viewer.Spectator());
  }

  private static List<Record> shown(RoundStep<ConfettiBomb> step) {
    return step.effects().stream().map(e -> ((ForEveryone) e).content()).toList();
  }

  // Settings and start

  @Test
  void aNewEntryHasFourModulesInFourMinutes() {
    assertThat(bomb.defaultSettings()).isEqualTo(SETTINGS);
    assertThat(bomb.id()).isEqualTo("confettiBomb");
    assertThat(bomb.name()).isEqualTo("Konfetti-Bombe");
    assertThat(bomb.offered()).isTrue();
    assertThat(bomb.botsCanPlay()).isFalse();
    assertThat(bomb.thinkingBotsCanPlay()).isFalse();
  }

  @Test
  void invalidSettingsAreRejectedWithTheReason() {
    for (int minutes : new int[] {1, 11}) {
      assertThatThrownBy(() -> new ConfettiBombSettings(minutes, 4, 10))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Die Zeit muss zwischen 2 und 10 Minuten liegen.");
    }
    for (int modules : new int[] {0, 9}) {
      assertThatThrownBy(() -> new ConfettiBombSettings(4, modules, 10))
          .hasMessage("Die Zahl der Module muss zwischen 1 und 8 liegen.");
    }
    for (int points : new int[] {0, 101}) {
      assertThatThrownBy(() -> new ConfettiBombSettings(4, 4, points))
          .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }

  @Test
  void aSinglePlayerCannotPlay() {
    ConfettiBomb round =
        bomb.start(SETTINGS, new RoundStart(Map.of(Team.RED, List.of(ANNA)), START, 7));

    assertThat(bomb.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(bomb.timeLimit(round)).isEmpty();
    assertThat(onTheMainScreen(round).phase()).isEqualTo("over");
  }

  @Test
  void theTeamsTakeTurnsAtTheBombAndTheOthersHaveTheManual() {
    for (long seed = -3; seed < 30; seed++) {
      ConfettiBomb round = bomb.start(SETTINGS, new RoundStart(FOUR, START, seed));

      assertThat(round.modules()).hasSize(4);
      assertThat(round.modules().stream().map(BombModule::operator))
          .containsExactlyInAnyOrder(ANNA, BEN, CARLA, DIRK);
      for (int i = 0; i < 4; i++) {
        BombModule module = round.modules().get(i);
        assertThat(module.owners())
            .hasSize(module.puzzle().entries())
            .containsAll(
                round.playing().stream().filter(p -> !p.equals(module.operator())).toList())
            .doesNotContain(module.operator());
        if (i > 0) {
          assertThat(FOUR.get(Team.RED).contains(module.operator()))
              .isNotEqualTo(FOUR.get(Team.RED).contains(round.modules().get(i - 1).operator()));
        }
      }
    }
  }

  @Test
  void twoPlayersOfOneTeamCanPlayToo() {
    ConfettiBomb round =
        bomb.start(SETTINGS, new RoundStart(Map.of(Team.BLUE, List.of(CARLA, DIRK)), START, 7));

    assertThat(round.modules().stream().map(BombModule::operator))
        .containsExactly(CARLA, DIRK, CARLA, DIRK);
  }

  @Test
  void theClockRunsForTheWholeBombAndIsTheSignalOfTheDevices() {
    ConfettiBomb round = bomb.start(SETTINGS, new RoundStart(FOUR, START, 7));

    assertThat(bomb.timeLimit(round)).contains(new TimeLimit(START, at(240)));
    assertThat(bomb.signalAt(round)).contains(at(240));
    assertThat(bomb.wakeUpAt(round)).isEmpty();
  }

  // Who sees what

  @Test
  void onlyThePlayerAtTheBombSeesTheFront() {
    for (Puzzle puzzle : List.of(WIRES, SYMBOLS, BUTTON, LIGHTS)) {
      ConfettiBomb round = with(puzzle);
      assertThat(seenBy(round, ANNA).front()).isNotNull();
      assertThat(seenBy(round, ANNA).pages()).isEmpty();
      for (Nickname reader : List.of(BEN, CARLA, DIRK)) {
        assertThat(seenBy(round, reader).front()).isNull();
        assertThat(seenBy(round, reader).review()).isNull();
      }
      assertThat(onTheMainScreen(round).front()).isNull();
      assertThat(onTheMainScreen(round).pages()).isEmpty();
      assertThat(onTheMainScreen(round).review()).isNull();
    }
  }

  @Test
  void theMainScreenGetsNothingOfFrontOrManualInItsData() {
    ConfettiBomb round = with(WIRES);

    String sent = JsonMapper.builder().build().writeValueAsString(onTheMainScreen(round));

    assertThat(sent)
        .contains("\"operator\":\"Anna\"", "\"kind\":\"WIRES\"")
        .doesNotContain("K7-42", "YELLOW", "Draht", "wireRules");
  }

  @Test
  void aReaderGetsOnlyTheirOwnEntries() {
    ConfettiBombView carla = seenBy(with(WIRES), CARLA);

    // Carla works on the second module herself, so she has no page for it.
    assertThat(carla.pages()).hasSize(1);
    assertThat(carla.pages().getFirst().module()).isEqualTo(1);
    assertThat(carla.pages().getFirst().wireRules())
        .containsExactly(
            new ConfettiBombView.BombWireRule(
                2, "Mehr als ein roter Draht?", "Nimm den zweiten von oben."),
            new ConfettiBombView.BombWireRule(
                5, "Stimmt keine andere Regel?", "Nimm den zweiten von unten."));
    assertThat(seenBy(with(WIRES), BEN).pages())
        .extracting(ConfettiBombView.BombPage::module)
        .containsExactly(1, 2);
  }

  @Test
  void everyEntryReachesExactlyOneReaderForEveryKind() {
    for (long seed = 0; seed < 50; seed++) {
      ConfettiBomb round = bomb.start(SETTINGS, new RoundStart(FOUR, START, seed));
      int entries =
          round.playing().stream()
              .flatMap(player -> seenBy(round, player).pages().stream())
              .filter(page -> page.module() == 1)
              .mapToInt(page ->
                  page.wireRules().size()
                      + page.symbols().size()
                      + page.lamps().size()
                      + page.words().size()
                      + page.lights().size())
              .sum();
      assertThat(entries).isEqualTo(round.current().puzzle().entries());
    }
  }

  @Test
  void someoneWhoJoinedLaterSeesNeitherFrontNorManual() {
    ConfettiBombView late = seenBy(with(WIRES), new Nickname("Eva"));

    assertThat(late.front()).isNull();
    assertThat(late.pages()).isEmpty();
  }

  @Test
  void onlyThePlayerAtTheBombActs() {
    ConfettiBomb round = with(WIRES);

    assertThat(bomb.allows(round, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(bomb.allows(round, CARLA, RoundAction.SUGGEST)).isFalse();
    assertThat(bomb.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
  }

  // The modules

  @Test
  void theRightWireSolvesTheModuleAndSomeoneElseGoesToTheBomb() {
    RoundStep<ConfettiBomb> step = act(with(WIRES), "cut", 1, 30);

    assertThat(step.state().solved()).isEqualTo(1);
    assertThat(step.state().current().operator()).isEqualTo(CARLA);
    assertThat(shown(step)).containsExactly(new ModuleSolved(1, "Carla"));
    assertThat(bomb.timeLimit(step.state())).contains(new TimeLimit(START, at(240)));
  }

  @Test
  void aWrongWireIsAFaultAndCostsTwentySeconds() {
    RoundStep<ConfettiBomb> step = act(with(WIRES), "cut", 2, 30);

    assertThat(step.state().faults()).isEqualTo(1);
    assertThat(step.state().solved()).isZero();
    assertThat(bomb.timeLimit(step.state())).contains(new TimeLimit(at(-20), at(220)));
    assertThat(shown(step)).containsExactly(new FaultMade("Anna", 1, 20));
  }

  @Test
  void symbolsArePressedFromTheLowestNumberToTheHighest() {
    ConfettiBomb round = with(SYMBOLS);
    for (int place : new int[] {1, 3, 0}) {
      RoundStep<ConfettiBomb> step = act(round, "press", place, 10);
      assertThat(step.effects()).isEmpty();
      round = step.state();
    }

    assertThat(act(round, "press", 2, 12).state().solved()).isEqualTo(1);
  }

  @Test
  void aWrongSymbolIsAFaultAndTheRightOnesStayPressed() {
    ConfettiBomb one = act(with(SYMBOLS), "press", 1, 10).state();

    ConfettiBomb wrong = act(one, "press", 0, 11).state();

    assertThat(wrong.faults()).isEqualTo(1);
    assertThat(seenBy(wrong, ANNA).front().symbols())
        .extracting(ConfettiBombView.BombSymbol::pressed)
        .containsExactly(false, true, false, false);
    assertThatThrownBy(() -> act(wrong, "press", 1, 12))
        .hasMessage("Dieses Zeichen ist schon gedrückt.");
  }

  private ConfettiBomb holding() {
    return act(with(BUTTON), "hold", null, 100).state();
  }

  private RoundStep<ConfettiBomb> release(@Nullable Integer shownMillis, double seconds) {
    return act(holding(), new RoundInput("release", null, shownMillis), seconds);
  }

  @Test
  void theLampShowsOnlyWhileTheButtonIsHeld() {
    assertThat(seenBy(with(BUTTON), ANNA).front().lamp()).isNull();
    assertThat(seenBy(holding(), ANNA).front().lamp()).isEqualTo(BombColour.BLUE);
  }

  @Test
  void lettingGoAtTheRightDigitSolvesTheButton() {
    // 2:16 is left from 103.0 (136 s) to just before 104.0.
    assertThat(release(136_000, 104).state().solved()).isEqualTo(1);
    assertThat(release(135_001, 104.9).state().solved()).isEqualTo(1);
    assertThat(release(136_001, 104).state().faults()).isEqualTo(1);
    assertThat(release(135_000, 105).state().faults()).isEqualTo(1);
  }

  @Test
  void theClockOfTheDeviceCountsUnlessItCannotBeTrue() {
    assertThat(release(135_500, 106).state().solved()).isEqualTo(1);
    assertThat(release(135_500, 108).state().faults()).isEqualTo(1);
    assertThat(release(-5, 104.5).state().solved()).isEqualTo(1);
    assertThat(release(null, 104.5).state().solved()).isEqualTo(1);
  }

  @Test
  void touchingTheButtonBrieflyChangesNothing() {
    RoundStep<ConfettiBomb> step = release(139_500, 100.5);

    assertThat(step.state()).isEqualTo(with(BUTTON));
    assertThat(step.effects()).isEmpty();
  }

  @Test
  void aReleaseWithoutHoldingChangesNothing() {
    assertThat(act(with(BUTTON), "release", null, 5).state()).isEqualTo(with(BUTTON));
  }

  @Test
  void theLightsAreTranslatedByColourAndPlace() {
    ConfettiBomb round = act(with(LIGHTS), "light", BombColour.GREEN.ordinal(), 5).state();
    round = act(round, "light", BombColour.PURPLE.ordinal(), 6).state();
    assertThat(seenBy(round, ANNA).front().entered()).isEqualTo(2);

    ConfettiBomb wrong = act(round, "light", BombColour.WHITE.ordinal(), 7).state();
    assertThat(wrong.faults()).isEqualTo(1);
    assertThat(seenBy(wrong, ANNA).front().entered()).isEqualTo(2);

    assertThat(act(wrong, "light", BombColour.GREEN.ordinal(), 8).state().solved()).isEqualTo(1);
  }

  @Test
  void movesOfAnotherModuleAreRejected() {
    for (RoundInput input :
        List.of(
            new RoundInput("press", 0),
            new RoundInput("cut", 5),
            new RoundInput("cut", -1),
            new RoundInput("cut", null),
            RoundInput.none())) {
      assertThatThrownBy(() -> act(with(WIRES), input, 1))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Das geht bei diesem Modul nicht.");
    }
    assertThatThrownBy(() -> act(with(LIGHTS), "light", 6, 1))
        .isInstanceOf(RejectionException.class);
  }

  // The end

  @Test
  void theThirdFaultMakesTheBombGoOffAndEverybodySeesTheSolution() {
    ConfettiBomb round = act(with(WIRES), "cut", 0, 10).state();
    round = act(round, "cut", 2, 11).state();
    RoundStep<ConfettiBomb> step = act(round, "cut", 3, 12);

    assertThat(shown(step)).containsExactly(new FaultMade("Anna", 3, 20), new BombWentOff());
    assertThat(step.state().phase()).isEqualTo(new Review(BombOutcome.FAULTS, 0, at(32)));
    assertThat(bomb.timeLimit(step.state())).isEmpty();
    assertThat(bomb.signalAt(step.state())).isEmpty();
    assertThat(bomb.resultEndsAt(step.state())).contains(at(32));
    for (ConfettiBombView view :
        List.of(onTheMainScreen(step.state()), seenBy(step.state(), DIRK))) {
      assertThat(view.review().front().serial()).isEqualTo("K7-42");
      assertThat(view.review().page().wireRules())
          .extracting(ConfettiBombView.BombWireRule::number)
          .containsExactly(2);
      assertThat(view.review().wire()).isEqualTo(1);
      assertThat(view.review().solution()).isEqualTo("Draht 2 (blau)");
      assertThat(view.operator()).isNull();
    }
  }

  @Test
  void theBombGoesOffWhenTheTimeRunsOut() {
    RoundStep<ConfettiBomb> step = bomb.handle(with(BUTTON), new TimeUp(at(240)));

    assertThat(step.state().phase()).isEqualTo(new Review(BombOutcome.TIME, 0, at(260)));
    assertThat(shown(step)).containsExactly(new BombWentOff());
    assertThat(onTheMainScreen(step.state()).review().front().lamp()).isEqualTo(BombColour.BLUE);
  }

  @Test
  void aFaultWithTooLittleTimeLeftMakesTheBombGoOff() {
    RoundStep<ConfettiBomb> step = act(with(WIRES), "cut", 0, 225);

    assertThat(step.state().phase()).isEqualTo(new Review(BombOutcome.TIME, 0, at(245)));
  }

  @Test
  void theLastModuleDefusesTheBombAndTheOneWithMostFaultsIsShown() {
    ConfettiBomb round = act(with(WIRES), "cut", 0, 10).state();
    round = act(round, "cut", 1, 11).state();
    RoundStep<ConfettiBomb> step = act(round, "cut", 1, 12);

    assertThat(shown(step)).containsExactly(new BombDefused());
    assertThat(step.state().phase()).isEqualTo(new Review(BombOutcome.DEFUSED, 0, at(32)));
    assertThat(onTheMainScreen(step.state()).solved()).isEqualTo(2);
  }

  @Test
  void theReviewShowsEveryKindWithTheEntriesThatDecide() {
    ConfettiBombView.BombPage symbols = reviewOf(SYMBOLS).page();
    assertThat(symbols.symbols())
        .extracting(ConfettiBombView.BombSymbolNumber::number)
        .containsExactly(12, 31, 48, 77);
    assertThat(reviewOf(BUTTON).page().lamps()).hasSize(1);
    assertThat(reviewOf(BUTTON).page().words()).hasSize(1);
    assertThat(reviewOf(BUTTON).solution()).isEqualTo("Loslassen, wenn die Uhr auf 6 endet");
    assertThat(reviewOf(LIGHTS).solution()).isEqualTo("grün, lila, grün");
    assertThat(reviewOf(LIGHTS).page().lights()).hasSize(3);
  }

  private ConfettiBombView.BombReview reviewOf(Puzzle puzzle) {
    return onTheMainScreen(bomb.handle(with(puzzle), new TimeUp(at(240))).state()).review();
  }

  @Test
  void bothTeamsGetTheSamePointsForEverySolvedModule() {
    ConfettiBomb solved = act(with(WIRES), "cut", 1, 30).state();
    ConfettiBomb review = bomb.handle(solved, new TimeUp(at(240))).state();
    assertThat(bomb.pointsOnceOver(review)).isEmpty();

    assertThat(bomb.handle(review, new WakeUp(at(250))).state()).isEqualTo(review);
    ConfettiBomb over = bomb.handle(review, new WakeUp(at(260))).state();

    assertThat(bomb.pointsOnceOver(over)).contains(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  // Leaving and restarting

  @Test
  void theEntriesOfARemovedReaderGoToOthersAndNobodyElseLosesAny() {
    ConfettiBomb round = with(WIRES);
    ConfettiBomb left = bomb.handle(round, new PlayerLeft(DIRK, at(5))).state();

    assertThat(left.current().operator()).isEqualTo(ANNA);
    assertThat(left.current().owners()).doesNotContain(DIRK, ANNA);
    assertThat(left.current().entriesOf(BEN)).containsAll(round.current().entriesOf(BEN));
    assertThat(left.current().entriesOf(CARLA)).containsAll(round.current().entriesOf(CARLA));
    assertThat(left.modules().get(1).owners()).doesNotContain(DIRK, CARLA);
  }

  @Test
  void whenThePlayerAtTheBombIsRemovedAnotherTakesOver() {
    ConfettiBomb left = bomb.handle(holding(), new PlayerLeft(ANNA, at(105))).state();

    Nickname next = left.current().operator();
    assertThat(next).isIn(BEN, DIRK);
    assertThat(left.current().owners()).doesNotContain(ANNA, next);
    assertThat(left.modules().get(1).owners()).doesNotContain(ANNA, CARLA);
    assertThat(seenBy(left, next).front().lamp()).isNull();
    assertThat(bomb.allows(left, next, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void afterARemovalNobodyIsAtTheBombTwiceInARow() {
    Map<Team, List<Nickname>> three =
        Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA, DIRK));
    for (int seed = 0; seed < 20; seed++) {
      ConfettiBomb round = bomb.start(SETTINGS, new RoundStart(three, START, seed));
      List<Nickname> operators =
          operatorsOf(bomb.handle(round, new PlayerLeft(ANNA, at(5))).state());

      for (int i = 1; i < operators.size(); i++) {
        assertThat(operators.get(i)).isNotEqualTo(operators.get(i - 1));
      }
    }
  }

  @Test
  void afterARemovalTheTeamsStillTakeTurns() {
    Nickname emil = new Nickname("Emil");
    Nickname frida = new Nickname("Frida");
    Map<Team, List<Nickname>> six =
        Map.of(Team.RED, List.of(ANNA, BEN, emil), Team.BLUE, List.of(CARLA, DIRK, frida));
    for (int seed = 0; seed < 20; seed++) {
      ConfettiBomb round = bomb.start(SETTINGS, new RoundStart(six, START, seed));
      for (int module = 0; module < 4; module++) {
        Nickname leaving = round.modules().get(module).operator();
        List<Nickname> operators =
            operatorsOf(bomb.handle(round, new PlayerLeft(leaving, at(5))).state());

        assertThat(operators).doesNotContain(leaving);
        for (int i = 1; i < operators.size(); i++) {
          assertThat(six.get(Team.RED).contains(operators.get(i)))
              .isNotEqualTo(six.get(Team.RED).contains(operators.get(i - 1)));
        }
      }
    }
  }

  private static List<Nickname> operatorsOf(ConfettiBomb round) {
    return round.modules().stream().map(BombModule::operator).toList();
  }

  @Test
  void withOnePlayerLeftTheRoundEndsWithThePointsSoFar() {
    ConfettiBomb round =
        bomb.start(new ConfettiBombSettings(4, 4, 10), new RoundStart(TWO, START, 7));
    ConfettiBomb solved = round.withCurrentSolved();

    ConfettiBomb left = bomb.handle(solved, new PlayerLeft(CARLA, at(5))).state();

    assertThat(left.phase()).isEqualTo(new Over());
    assertThat(bomb.pointsOnceOver(left)).contains(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  @Test
  void aRoundSurvivesARestart() {
    JsonMapper json = JsonMapper.builder().build();
    ConfettiBomb pressed = act(with(SYMBOLS), "press", 1, 10).state();
    ConfettiBomb review = bomb.handle(with(LIGHTS), new TimeUp(at(240))).state();
    ConfettiBomb started = bomb.start(SETTINGS, new RoundStart(FOUR, START, 7));
    for (ConfettiBomb round : List.of(pressed, holding(), review, started)) {
      ConfettiBomb read = json.readValue(json.writeValueAsString(round), bomb.stateType());
      assertThat(read).isEqualTo(round);
    }
  }
}

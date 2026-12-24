package de.friendsduel.round.samewavelength;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.samewavelength.SameWavelengthEffect.WavelengthPointerMoved;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class SameWavelengthRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START_AT = Instant.parse("2026-12-24T20:00:00Z");
  private static final Instant LATER = START_AT.plusSeconds(10);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname EVA = new Nickname("Eva");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN, EVA), Team.BLUE, List.of(CARLA, DIRK));
  private static final SameWavelengthSettings SETTINGS =
      new SameWavelengthSettings(3, 45, 45, null, null);

  private final PlannedWavelengthCatalog catalog = new PlannedWavelengthCatalog();
  private final SameWavelengthRoundType type = new SameWavelengthRoundType(catalog);

  @Test
  void aTurnGoesFromTheHintOverThePointersAndTheSideTipsToThePoints() {
    SameWavelength state = redStarts(TEAMS);
    int target = state.target();
    assertThat(type.allows(state, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(type.allows(state, BEN, RoundAction.SUGGEST)).isFalse();
    assertThat(type.allows(state, CARLA, RoundAction.SUGGEST)).isFalse();

    state = hint(state, ANNA, "Socken in Sandalen");
    state = lock(state, BEN, target);
    assertThat(viewOf(state, BEN).phase()).isEqualTo(WavelengthStage.ADJUSTING);
    assertThat(type.allows(state, BEN, RoundAction.SUGGEST)).isFalse();
    state = lock(state, EVA, target);

    assertThat(viewOf(state, CARLA).phase()).isEqualTo(WavelengthStage.LAST_CALL);
    state = tip(state, CARLA, "left");
    state = tip(state, DIRK, "left");

    SameWavelengthView revealed = viewOf(state, CARLA);
    assertThat(revealed.phase()).isEqualTo(WavelengthStage.REVEALED);
    assertThat(revealed.target()).isEqualTo(target);
    assertThat(revealed.result()).isEqualTo(new WavelengthResult(target, 4, null, 0));
    assertThat(revealed.roundPoints()).containsEntry(Team.RED, 4).containsEntry(Team.BLUE, 0);
  }

  @Test
  void onlyTheGiverGetsTheTargetUntilItIsRevealed() {
    SameWavelength hinting = redStarts(TEAMS);
    SameWavelength adjusting = hint(hinting, ANNA, "Socken");
    SameWavelength lastCall = lock(lock(adjusting, BEN, 40), EVA, 60);

    for (SameWavelength state : List.of(hinting, adjusting, lastCall)) {
      assertThat(viewOf(state, ANNA).target()).isEqualTo(state.target());
      for (Nickname other : List.of(BEN, EVA, CARLA, DIRK)) {
        assertThat(viewOf(state, other).target()).isNull();
        assertThat(viewOf(state, other).result()).isNull();
      }
      assertThat(type.viewFor(state, new Viewer.Spectator()).target()).isNull();
    }
    SameWavelength revealed = timeUp(lastCall);
    assertThat(type.viewFor(revealed, new Viewer.Spectator()).target())
        .isEqualTo(revealed.target());
    // The next turn has a new target, and its predecessor's reveal does not open it.
    SameWavelength next = timeUp(revealed);
    assertThat(type.viewFor(next, new Viewer.Spectator()).target()).isNull();
    assertThat(viewOf(next, ANNA).target()).isNull();
  }

  @Test
  void theTipsOfTheOtherTeamStayWithItUntilTheTargetIsRevealed() {
    SameWavelength state = tip(hint(redStarts(TEAMS), ANNA, "Socken"), CARLA, "right");

    assertThat(viewOf(state, BEN).tipped()).containsExactly("Carla");
    assertThat(viewOf(state, BEN).tips()).isEmpty();
    assertThat(viewOf(state, ANNA).tips()).isEmpty();
    assertThat(type.viewFor(state, new Viewer.Spectator()).tips()).isEmpty();
    assertThat(viewOf(state, DIRK).tips())
        .containsExactly(new WavelengthTip("Carla", WavelengthSide.RIGHT));
  }

  @Test
  void aMoveOfThePointerIsALightStepThatTellsEverybodyWhereItStands() {
    SameWavelength state = hint(redStarts(TEAMS), ANNA, "Socken");

    RoundStep<SameWavelength> step = act(state, BEN, new RoundInput(null, 37));

    assertThat(step.light()).isTrue();
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WavelengthPointerMoved(1, "Ben", 37)));
    assertThat(viewOf(step.state(), CARLA).pointers())
        .containsExactly(new WavelengthPointer("Ben", 37, false));
  }

  @Test
  void whenTheTimeIsUpPointersCountWhereTheyStandAndTheMiddleIsScored() {
    SameWavelength state = hint(redStarts(TEAMS), ANNA, "Socken");
    int target = state.target();
    int away = target > 50 ? -1 : 1;
    state = act(state, BEN, new RoundInput(null, target + away * 2)).state();
    state = act(state, EVA, new RoundInput(null, target + away * 14)).state();
    state = tip(state, CARLA, away > 0 ? "left" : "right");

    state = timeUp(timeUp(state));

    WavelengthResult result = viewOf(state, BEN).result();
    assertThat(result.middle()).isEqualTo(target + away * 8);
    assertThat(result.points()).isEqualTo(3);
    assertThat(result.sidePoints()).isEqualTo(1);
    assertThat(viewOf(state, BEN).roundPoints())
        .containsEntry(Team.RED, 3)
        .containsEntry(Team.BLUE, 1);
  }

  @Test
  void aBullseyeLeavesNothingForTheOtherTeam() {
    SameWavelength state = hint(redStarts(TEAMS), ANNA, "Socken");
    int position = state.target() + 1;
    state = lock(lock(state, BEN, position), EVA, position);
    state = tip(tip(state, CARLA, "left"), DIRK, "left");

    assertThat(viewOf(state, BEN).result().sidePoints()).isZero();
  }

  @Test
  void withoutAHintOrWithoutAPointerNobodyScoresAndTheTargetIsShown() {
    SameWavelength noHint = timeUp(redStarts(TEAMS));
    SameWavelength noPointer = timeUp(hint(redStarts(TEAMS), ANNA, "Socken"));

    for (SameWavelength state : List.of(noHint, noPointer)) {
      assertThat(viewOf(state, BEN).phase()).isEqualTo(WavelengthStage.REVEALED);
      assertThat(viewOf(state, BEN).target()).isNotNull();
      assertThat(viewOf(state, BEN).result()).isEqualTo(new WavelengthResult(null, 0, null, 0));
    }
  }

  @Test
  void theTeamsTakeTurnsAndEveryoneGivesAHintBeforeSomebodyDoesTwice() {
    SameWavelength state = redStarts(TEAMS);
    List<String> givers = new ArrayList<>();
    while (type.pointsOnceOver(state).isEmpty()) {
      givers.add(viewOf(state, ANNA).giver());
      state = timeUp(timeUp(state));
    }

    assertThat(givers).containsExactly("Anna", "Carla", "Ben", "Dirk", "Eva", "Carla");
    assertThat(type.pointsOnceOver(state)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void oneAgainstOneIsPlayedTogetherAndBothTeamsGetTheSamePoints() {
    SameWavelength state = redStarts(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA)));
    assertThat(viewOf(state, CARLA).role()).isEqualTo(WavelengthRole.GUESSER);

    state = lock(hint(state, ANNA, "Socken"), CARLA, state.target());

    assertThat(viewOf(state, ANNA).phase()).isEqualTo(WavelengthStage.REVEALED);
    assertThat(viewOf(state, ANNA).roundPoints()).isEqualTo(Map.of(Team.RED, 4, Team.BLUE, 4));
    assertThat(viewOf(timeUp(state), ANNA).giver()).isEqualTo("Carla");
  }

  @Test
  void aSinglePlayerOrAnEmptyCatalogEndsTheRoundWithoutPoints() {
    SameWavelength alone = redStarts(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of()));
    catalog.most = 0;
    SameWavelength withoutScales = type.start(SETTINGS, new RoundStart(TEAMS, START_AT, 1));

    for (SameWavelength state : List.of(alone, withoutScales)) {
      assertThat(type.pointsOnceOver(state)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
      assertThat(viewOf(state, ANNA).turnCount()).isZero();
    }
    assertThat(catalog.drawn).isEmpty();
  }

  @Test
  void aRemovedGiverIsReplacedWhileTheHintIsMissing() {
    SameWavelength state = left(redStarts(TEAMS), ANNA);

    assertThat(viewOf(state, BEN).role()).isEqualTo(WavelengthRole.GIVER);
    assertThat(viewOf(state, BEN).turnNumber()).isEqualTo(1);
    assertThat(type.timeLimit(state).orElseThrow().start()).isEqualTo(LATER);
  }

  @Test
  void aRemovedGuesserTakesThePointerAlongAndHoldsNobodyUp() {
    SameWavelength state = hint(redStarts(TEAMS), ANNA, "Socken");
    state = act(state, EVA, new RoundInput(null, 90)).state();
    state = lock(state, BEN, 30);

    state = left(state, EVA);

    assertThat(viewOf(state, BEN).phase()).isEqualTo(WavelengthStage.LAST_CALL);
    assertThat(viewOf(state, BEN).pointers())
        .containsExactly(new WavelengthPointer("Ben", 30, true));
  }

  @Test
  void aTeamThatShrinksToOnePlayerLosesItsTurns() {
    SameWavelength state = left(timeUp(timeUp(redStarts(TEAMS))), CARLA);

    assertThat(viewOf(state, DIRK).turnNumber()).isEqualTo(3);
    assertThat(viewOf(state, DIRK).team()).isEqualTo(Team.RED);
  }

  @Test
  void hintsWithTheEndsOrNumbersAndImpossibleInputsAreRejected() {
    SameWavelength hinting = redStarts(TEAMS);
    SameWavelength adjusting = hint(hinting, ANNA, "Socken");

    assertRejected(hinting, ANNA, new RoundInput("sehr peinlich", null), "enthält „peinlich“");
    assertRejected(hinting, ANNA, new RoundInput("80", null), "Zahlen");
    assertRejected(hinting, ANNA, RoundInput.none(), "Bitte gib einen Hinweis ein.");
    assertRejected(adjusting, BEN, new RoundInput(null, 101), "nicht erlaubt");
    assertRejected(adjusting, BEN, new RoundInput(null, -1), "nicht erlaubt");
    assertRejected(adjusting, BEN, new RoundInput("lock", null), "nicht erlaubt");
    assertRejected(adjusting, BEN, new RoundInput("left", null), "nicht erlaubt");
    assertRejected(adjusting, CARLA, new RoundInput(null, 50), "nicht erlaubt");
  }

  @Test
  void settingsOutsideTheLimitsAndUnknownPacksAreRejected() {
    assertThatThrownBy(() -> new SameWavelengthSettings(7, 45, 45, null, null))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new SameWavelengthSettings(3, 14, 45, null, null))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new SameWavelengthSettings(3, 45, 121, null, null))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(
            () -> type.checkSettings(new SameWavelengthSettings(3, 45, 45, "nix", "Nix")))
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
    type.checkSettings(new SameWavelengthSettings(3, 45, 45, "alltag", "Alltag"));
  }

  @Test
  void theStateSurvivesSaving() {
    SameWavelength state = hint(redStarts(TEAMS), ANNA, "Socken");
    state = tip(act(state, BEN, new RoundInput(null, 12)).state(), CARLA, "left");
    for (SameWavelength saved : List.of(redStarts(TEAMS), state, timeUp(timeUp(state)))) {
      assertThat(JSON.readValue(JSON.writeValueAsString(saved), SameWavelength.class))
          .isEqualTo(saved);
    }
  }

  @ParameterizedTest
  @EnumSource(BotLevel.class)
  void botsPlayAWholeRoundWithMovesTheRoundAllows(BotLevel level) {
    assertThat(playedByBots(level, null)).isEqualTo(6);
  }

  @ParameterizedTest
  @ValueSource(strings = {"Mützen\nHüte", "peinlich", "Irgendwo bei 63.", "999", ""})
  void thinkingBotsPlayAWholeRoundWhateverTheModelReplies(String reply) {
    assertThat(playedByBots(BotLevel.JOKER, FakeBotMind.answering(question -> reply))).isEqualTo(6);
    assertThat(playedByBots(BotLevel.JOKER, FakeBotMind.silent())).isEqualTo(6);
  }

  @Test
  void aThinkingBotIsNeverToldTheTargetUnlessItGivesTheHint() {
    SameWavelength state = hint(redStarts(TEAMS), ANNA, "Socken");
    var mind = FakeBotMind.answering(question -> "63");

    BotMove move = type.thinkingBotMove(state, BEN, BotLevel.JOKER, mind).orElseThrow();

    assertThat(move.input()).isEqualTo(new RoundInput("lock", 63));
    assertThat(mind.asked())
        .extracting(BotQuestion::situation)
        .containsExactly("Links bei 0: peinlich\nRechts bei 100: cool\nDer Hinweis: Socken");
  }

  // Lets every player be a bot and returns how many turns ended with a hint and a pointer.
  private int playedByBots(BotLevel level, BotMind mind) {
    SameWavelength state = redStarts(TEAMS);
    List<Nickname> bots = TEAMS.values().stream().flatMap(List::stream).toList();
    int scored = 0;
    for (int step = 0; step < 200 && type.pointsOnceOver(state).isEmpty(); step++) {
      SameWavelength now = state;
      Optional<Map.Entry<Nickname, BotMove>> next =
          bots.stream()
              .flatMap(bot ->
                  (mind == null
                          ? type.botMove(now, bot, level)
                          : type.thinkingBotMove(now, bot, level, mind))
                      .map(move -> Map.entry(bot, move)).stream())
              .min((one, other) -> one.getValue().at().compareTo(other.getValue().at()));
      Instant end = type.timeLimit(state).orElseThrow().end();
      if (next.isEmpty()) {
        assertThat(viewOf(state, ANNA).phase()).isEqualTo(WavelengthStage.REVEALED);
        scored += viewOf(state, ANNA).result().middle() == null ? 0 : 1;
        state = type.handle(state, new TimeUp(end)).state();
        continue;
      }
      BotMove move = next.get().getValue();
      Nickname bot = next.get().getKey();
      assertThat(move.at()).isBefore(end);
      assertThat(type.allows(state, bot, move.action())).isTrue();
      type.checkInput(state, bot, move.action(), move.input());
      state =
          type.handle(state, new PlayerActed(bot, move.action(), move.input(), move.at())).state();
    }
    return scored;
  }

  private SameWavelength redStarts(Map<Team, List<Nickname>> teams) {
    return LongStream.range(0, 100)
        .mapToObj(seed -> type.start(SETTINGS, new RoundStart(teams, START_AT, seed)))
        .filter(state -> state.startingTeam() == Team.RED)
        .findFirst()
        .orElseThrow();
  }

  private SameWavelength hint(SameWavelength state, Nickname giver, String hint) {
    return act(state, giver, new RoundInput(hint, null)).state();
  }

  private SameWavelength lock(SameWavelength state, Nickname player, int position) {
    return act(state, player, new RoundInput("lock", position)).state();
  }

  private SameWavelength tip(SameWavelength state, Nickname player, String side) {
    return act(state, player, new RoundInput(side, null)).state();
  }

  private RoundStep<SameWavelength> act(SameWavelength state, Nickname player, RoundInput input) {
    assertThat(type.allows(state, player, RoundAction.SUGGEST)).isTrue();
    type.checkInput(state, player, RoundAction.SUGGEST, input);
    return type.handle(state, new PlayerActed(player, RoundAction.SUGGEST, input, LATER));
  }

  private SameWavelength timeUp(SameWavelength state) {
    return handled(state, new TimeUp(type.timeLimit(state).orElseThrow().end()));
  }

  private SameWavelength left(SameWavelength state, Nickname player) {
    return handled(state, new PlayerLeft(player, LATER));
  }

  private SameWavelength handled(SameWavelength state, RoundEvent event) {
    return type.handle(state, event).state();
  }

  private SameWavelengthView viewOf(SameWavelength state, Nickname player) {
    Team team = List.of(CARLA, DIRK).contains(player) ? Team.BLUE : Team.RED;
    return type.viewFor(state, new Viewer.Player(player, team));
  }

  private void assertRejected(
      SameWavelength state, Nickname player, RoundInput input, String reason) {
    assertThatThrownBy(() -> type.checkInput(state, player, RoundAction.SUGGEST, input))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining(reason);
  }
}

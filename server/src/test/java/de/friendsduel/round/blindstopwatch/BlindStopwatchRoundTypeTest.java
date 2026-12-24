package de.friendsduel.round.blindstopwatch;

import static de.friendsduel.round.blindstopwatch.StopwatchScoringTest.ANNA;
import static de.friendsduel.round.blindstopwatch.StopwatchScoringTest.BEN;
import static de.friendsduel.round.blindstopwatch.StopwatchScoringTest.CARLA;
import static de.friendsduel.round.blindstopwatch.StopwatchScoringTest.DIRK;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.BotLevel;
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
import de.friendsduel.round.blindstopwatch.BlindStopwatchEffect.StopwatchRevealed;
import de.friendsduel.round.blindstopwatch.BlindStopwatchView.StopwatchRanked;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class BlindStopwatchRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-19T20:00:00Z");
  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), ROUND_START, 99);
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_BEN = new Viewer.Player(BEN, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);

  private final BlindStopwatchRoundType stopwatch = new BlindStopwatchRoundType();

  private BlindStopwatch started(int rounds) {
    return stopwatch.start(new BlindStopwatchSettings(rounds, StopwatchTarget.TEN, 15), START);
  }

  private Instant startOf(BlindStopwatch round) {
    return stopwatch.signalAt(round).orElseThrow();
  }

  private RoundStep<BlindStopwatch> stop(BlindStopwatch round, Nickname player, int millis) {
    return stopwatch.handle(
        round,
        new PlayerActed(
            player,
            RoundAction.BUZZ,
            RoundInput.measured(millis),
            startOf(round).plusMillis(millis + 80)));
  }

  private BlindStopwatch stopped(BlindStopwatch round, Nickname player, int millis) {
    return stop(round, player, millis).state();
  }

  private BlindStopwatch revealedAtTheDeadline(BlindStopwatch round) {
    return stopwatch.handle(round, new WakeUp(stopwatch.wakeUpAt(round).orElseThrow())).state();
  }

  private BlindStopwatch next(BlindStopwatch round) {
    return stopwatch
        .handle(round, new TimeUp(stopwatch.timeLimit(round).orElseThrow().end()))
        .state();
  }

  @Test
  void isOfferedWithThreeHeatsAimingAtTenSecondsForFifteenPoints() {
    assertThat(stopwatch.id()).isEqualTo("blindStopwatch");
    assertThat(stopwatch.name()).isEqualTo("Blind-Stoppuhr");
    assertThat(stopwatch.offered()).isTrue();
    assertThat(stopwatch.defaultSettings())
        .isEqualTo(new BlindStopwatchSettings(3, StopwatchTarget.TEN, 15));
    assertThat(stopwatch.presentation().description())
        .isEqualTo("Die Uhr wird nach 3 Sekunden blind. Stoppe so nah wie möglich am Ziel.");
  }

  @Test
  void rejectsSettingsOutsideTheLimits() {
    assertThatThrownBy(() -> new BlindStopwatchSettings(0, StopwatchTarget.TEN, 15))
        .hasMessage("Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.");
    assertThatThrownBy(() -> new BlindStopwatchSettings(6, StopwatchTarget.TEN, 15))
        .hasMessage("Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.");
    assertThatThrownBy(() -> new BlindStopwatchSettings(3, StopwatchTarget.TEN, 0))
        .hasMessage("Die Punkte je Durchgang müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new BlindStopwatchSettings(3, StopwatchTarget.TEN, 101))
        .hasMessage("Die Punkte je Durchgang müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new BlindStopwatchSettings(3, null, 15))
        .hasMessage("Bitte wähle ein Ziel.");
  }

  @Test
  void aHeatStartsAfterThreeSecondsOfCountdownAndShowsNoTimeLimit() {
    BlindStopwatch round = started(3);

    assertThat(startOf(round)).isEqualTo(ROUND_START.plusSeconds(3));
    assertThat(stopwatch.wakeUpAt(round)).contains(ROUND_START.plusSeconds(3 + 10 + 5 + 2));
    assertThat(stopwatch.timeLimit(round)).isEmpty();
    BlindStopwatchView view = stopwatch.viewFor(round, AS_ANNA);
    assertThat(view.phase()).isEqualTo("running");
    assertThat(view.target()).isEqualTo(10);
    assertThat(view.roundNumber()).isEqualTo(1);
    assertThat(view.roundCount()).isEqualTo(3);
  }

  @Test
  void aChangingTargetPlaysTheDrawnTargetsAndHidesTheLaterOnes() {
    BlindStopwatch round =
        stopwatch.start(new BlindStopwatchSettings(5, StopwatchTarget.CHANGING, 15), START);
    List<Integer> targets = Targets.of(StopwatchTarget.CHANGING, 99, 5);

    assertThat(stopwatch.viewFor(round, AS_ANNA).target()).isEqualTo(targets.get(0));
    assertThat(stopwatch.wakeUpAt(round)).contains(startOf(round).plusSeconds(targets.get(0) + 7L));
    BlindStopwatch second = next(revealedAtTheDeadline(round));
    assertThat(stopwatch.viewFor(second, AS_ANNA).target()).isEqualTo(targets.get(1));
  }

  @Test
  void revealsOnceEveryoneHasStopped() {
    BlindStopwatch round = started(3);
    round = stopped(round, ANNA, 10_120);
    round = stopped(round, BEN, 10_310);
    round = stopped(round, CARLA, 11_050);
    RoundStep<BlindStopwatch> last = stop(round, DIRK, 9_940);

    assertThat(last.state().phase()).isInstanceOf(StopwatchPhase.Showing.class);
    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(new StopwatchRevealed(List.of("Dirk"), List.of(Team.BLUE))));
    assertThat(last.state().roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 15));
    Instant revealedAt = startOf(round).plusMillis(9_940 + 80);
    assertThat(stopwatch.timeLimit(last.state()))
        .contains(new TimeLimit(revealedAt, revealedAt.plus(Duration.ofSeconds(10))));
    assertThat(stopwatch.signalAt(last.state())).isEmpty();
    assertThat(stopwatch.wakeUpAt(last.state())).isEmpty();
    assertThat(stopwatch.viewFor(last.state(), AS_BEN).result().ranking())
        .extracting(
            StopwatchRanked::nickname, StopwatchRanked::hundredths, StopwatchRanked::deviation)
        .containsExactly(
            tuple("Dirk", 994, -6),
            tuple("Anna", 1012, 12),
            tuple("Ben", 1031, 31),
            tuple("Carla", 1105, 105));
  }

  @Test
  void aLaterArrivingShorterStopWins() {
    BlindStopwatch round = started(1);
    Instant start = startOf(round);
    round = act(round, ANNA, 10_200, start.plusMillis(10_220));
    round = act(round, CARLA, 10_050, start.plusMillis(10_900));

    BlindStopwatch revealed = revealedAtTheDeadline(round);

    assertThat(revealed.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 15));
  }

  private BlindStopwatch act(BlindStopwatch round, Nickname player, int millis, Instant at) {
    return stopwatch
        .handle(round, new PlayerActed(player, RoundAction.BUZZ, RoundInput.measured(millis), at))
        .state();
  }

  @Test
  void atTheDeadlineThePlayersWithoutAStopHaveNoStop() {
    BlindStopwatch round = started(1);
    round = stopped(round, ANNA, 10_000);
    round = stopped(round, BEN, 10_100);
    round = stopped(round, CARLA, 10_200);

    assertThat(round.phase()).isInstanceOf(StopwatchPhase.Running.class);
    BlindStopwatch revealed = revealedAtTheDeadline(round);

    assertThat(stopwatch.viewFor(revealed, AS_ANNA).result().ranking().getLast())
        .isEqualTo(new StopwatchRanked("Dirk", Team.BLUE, null, null, false));
  }

  @Test
  void showsTheResultTenSecondsThenStartsTheNextHeatWithItsCountdown() {
    BlindStopwatch round = revealedAtTheDeadline(started(3));
    Instant end = stopwatch.timeLimit(round).orElseThrow().end();

    BlindStopwatch second = next(round);

    assertThat(stopwatch.viewFor(second, AS_ANNA).roundNumber()).isEqualTo(2);
    assertThat(stopwatch.viewFor(second, AS_ANNA).phase()).isEqualTo("running");
    assertThat(startOf(second)).isEqualTo(end.plusSeconds(3));
    assertThat(second.stops()).isEmpty();
    assertThat(stopwatch.pointsOnceOver(second)).isEmpty();
  }

  @Test
  void endsAfterTheLastHeatWithTheSumOfAllHeats() {
    BlindStopwatch round = started(3);
    round = winHeat(round, DIRK, ANNA);
    round = winHeat(round, ANNA, DIRK);
    round = winHeat(round, CARLA, BEN);

    assertThat(stopwatch.pointsOnceOver(round)).contains(Map.of(Team.RED, 15, Team.BLUE, 30));
    assertThat(stopwatch.viewFor(round, AS_ANNA).phase()).isEqualTo("over");
  }

  private BlindStopwatch winHeat(BlindStopwatch round, Nickname winner, Nickname loser) {
    BlindStopwatch heat = stopped(round, winner, 10_000);
    heat = stopped(heat, loser, 11_000);
    return next(revealedAtTheDeadline(heat));
  }

  @Test
  void acceptsOneStopPerPlayerWithAPlausibleDuration() {
    BlindStopwatch round = started(1);

    assertThatThrownBy(() -> stopwatch.checkInput(round, ANNA, RoundAction.BUZZ, RoundInput.none()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte drücke den Knopf der Runde.");
    assertThatThrownBy(
            () -> stopwatch.checkInput(round, ANNA, RoundAction.BUZZ, RoundInput.measured(60_001)))
        .hasMessage("Diese Zeit kann nicht stimmen.");
    assertThatThrownBy(
            () -> stopwatch.checkInput(round, ANNA, RoundAction.BUZZ, RoundInput.measured(-1)))
        .hasMessage("Diese Zeit kann nicht stimmen.");
    BlindStopwatch afterAnna = stopped(round, ANNA, 9_900);
    assertThatThrownBy(() ->
            stopwatch.checkInput(afterAnna, ANNA, RoundAction.BUZZ, RoundInput.measured(10_000)))
        .hasMessage("Du hast in diesem Durchgang schon gestoppt.");
  }

  @Test
  void onlyPlayersOfTheRoundMayStopAndOnlyWhileAHeatRuns() {
    BlindStopwatch round = started(1);

    assertThat(stopwatch.allows(round, ANNA, RoundAction.BUZZ)).isTrue();
    assertThat(stopwatch.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(stopwatch.allows(round, new Nickname("Fritz"), RoundAction.BUZZ)).isFalse();
    assertThat(stopwatch.allows(revealedAtTheDeadline(round), ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(stopwatch.allows(stopped(round, ANNA, 10_000), ANNA, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void beforeTheRevealNoViewTellsOfAStopOrATimeExceptTheOwnStop() throws Exception {
    BlindStopwatch round = stopped(started(1), ANNA, 9_870);

    assertThat(stopwatch.viewFor(round, AS_ANNA).stopped()).isTrue();
    assertThat(JSON.writeValueAsString(stopwatch.viewFor(round, AS_ANNA))).doesNotContain("987");
    for (Viewer viewer : List.of(AS_BEN, AS_CARLA, new Viewer.Spectator())) {
      BlindStopwatchView view = stopwatch.viewFor(round, viewer);
      assertThat(view.stopped()).isFalse();
      assertThat(view.result()).isNull();
      assertThat(JSON.writeValueAsString(view)).doesNotContain("987");
    }
  }

  @Test
  void aRemovedPlayersStopNoLongerCountsAndTheHeatStopsWaitingForThem() {
    BlindStopwatch round = started(1);
    round = stopped(round, DIRK, 10_000);
    round = stopped(round, ANNA, 10_300);
    round = stopped(round, BEN, 10_400);

    BlindStopwatch withoutDirk =
        stopwatch.handle(round, new PlayerLeft(DIRK, startOf(round).plusSeconds(11))).state();
    assertThat(withoutDirk.phase()).isInstanceOf(StopwatchPhase.Running.class);
    RoundStep<BlindStopwatch> revealed =
        stopwatch.handle(withoutDirk, new PlayerLeft(CARLA, startOf(round).plusSeconds(12)));

    assertThat(revealed.state().phase()).isInstanceOf(StopwatchPhase.Showing.class);
    assertThat(stopwatch.viewFor(revealed.state(), AS_ANNA).result().ranking())
        .extracting(StopwatchRanked::nickname)
        .containsExactly("Anna", "Ben");
    assertThat(revealed.state().roundPoints()).isEqualTo(Map.of(Team.RED, 15, Team.BLUE, 0));
  }

  @Test
  void survivesSavingAndReading() throws Exception {
    BlindStopwatch round =
        stopwatch.start(new BlindStopwatchSettings(3, StopwatchTarget.CHANGING, 15), START);
    round = winHeat(round, ANNA, CARLA);
    round = stopped(round, BEN, 7_100);

    BlindStopwatch read = JSON.readValue(JSON.writeValueAsString(round), stopwatch.stateType());

    assertThat(read).isEqualTo(round);
    BlindStopwatch shown = revealedAtTheDeadline(read);
    assertThat(JSON.readValue(JSON.writeValueAsString(shown), stopwatch.stateType()))
        .isEqualTo(shown);
  }

  @Test
  void aBotStopsNearTheTargetCloserTheHigherItsLevelAndOnce() {
    long hardMiss = 0;
    long easyMiss = 0;
    for (int bot = 0; bot < 40; bot++) {
      var name = new Nickname("Bot " + bot);
      var players = Map.of(Team.RED, List.of(name), Team.BLUE, List.of(CARLA));
      BlindStopwatch withBot =
          stopwatch.start(stopwatch.defaultSettings(), new RoundStart(players, ROUND_START, 99));
      var hard = stopwatch.botMove(withBot, name, BotLevel.HARD).orElseThrow();
      var easy = stopwatch.botMove(withBot, name, BotLevel.EASY).orElseThrow();
      assertThat(hard.action()).isEqualTo(RoundAction.BUZZ);
      assertThat(hard.at()).isEqualTo(startOf(withBot).plusMillis(hard.input().durationMillis()));
      assertThat(stopwatch.botMove(withBot, name, BotLevel.HARD)).contains(hard);
      hardMiss += Math.abs(hard.input().durationMillis() - 10_000);
      easyMiss += Math.abs(easy.input().durationMillis() - 10_000);
      BlindStopwatch afterStop =
          stopwatch
              .handle(withBot, new PlayerActed(name, RoundAction.BUZZ, hard.input(), hard.at()))
              .state();
      assertThat(stopwatch.botMove(afterStop, name, BotLevel.HARD)).isEmpty();
    }
    assertThat(hardMiss).isLessThan(easyMiss);
    assertThat(stopwatch.botsCanPlay()).isTrue();
  }
}

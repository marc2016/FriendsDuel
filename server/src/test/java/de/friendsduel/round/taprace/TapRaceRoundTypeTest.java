package de.friendsduel.round.taprace;

import static de.friendsduel.round.taprace.RelayTest.ANNA;
import static de.friendsduel.round.taprace.RelayTest.BEN;
import static de.friendsduel.round.taprace.RelayTest.CARLA;
import static de.friendsduel.round.taprace.RelayTest.DIRK;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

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
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceFinished;
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceHandedOver;
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceOver;
import de.friendsduel.round.taprace.TapRaceView.TapRaceLane;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class TapRaceRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-19T20:00:00Z");
  private static final RoundStart FOUR =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), START, 7);

  private final TapRaceRoundType race = new TapRaceRoundType();

  private TapRace started(String mode, int heats) {
    return race.start(new TapRaceSettings(mode, heats, 20), FOUR);
  }

  /** Through the countdown: the race runs from START + 3 s. */
  private TapRace running(TapRace round) {
    TapRace counted = race.handle(round, new WakeUp(race.wakeUpAt(round).orElseThrow())).state();
    counted = race.handle(counted, new WakeUp(race.wakeUpAt(counted).orElseThrow())).state();
    Instant end = race.timeLimit(counted).orElseThrow().end();
    return race.handle(counted, new TimeUp(end)).state();
  }

  private static Instant race(long millis) {
    return START.plusSeconds(3).plusMillis(millis);
  }

  private RoundStep<TapRace> tap(TapRace round, Nickname player, int taps, long millis) {
    return race.handle(
        round,
        new PlayerActed(player, RoundAction.SUGGEST, new RoundInput("tap", taps), race(millis)));
  }

  /** Taps steadily at 15 a second until {@code taps} have counted or the time is reached. */
  private TapRace tapTo(TapRace round, Nickname player, int taps, long fromMillis) {
    TapRace now = round;
    long millis = fromMillis;
    while (now.lanes().stream().anyMatch(l -> l.runner().map(player::equals).orElse(false))
        && tapsOf(now, player) < taps) {
      millis += 200;
      now = tap(now, player, Math.min(3, taps - tapsOf(now, player)), millis).state();
    }
    return now;
  }

  private static int tapsOf(TapRace round, Nickname player) {
    return round.lanes().stream()
        .filter(l -> l.owner().equals(player.value()) || l.runners().contains(player))
        .findFirst()
        .orElseThrow()
        .taps();
  }

  @Test
  void aNewEntryRunsAloneWithThreeHeatsAndTwentyPoints() {
    assertThat(race.defaultSettings()).isEqualTo(new TapRaceSettings("solo", 3, 20));
    assertThat(race.name()).isEqualTo("Tipp-Rennen");
  }

  @Test
  void invalidSettingsAreRejectedWithTheReason() {
    assertThatThrownBy(() -> new TapRaceSettings("solo", 0, 20))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl der Läufe muss zwischen 1 und 5 liegen.");
    assertThatThrownBy(() -> new TapRaceSettings("solo", 6, 20))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new TapRaceSettings("solo", 3, 101))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new TapRaceSettings("sprint", 3, 20))
        .hasMessage("Diesen Ablauf gibt es nicht.");
  }

  @Test
  void theCountdownShowsThreeTwoOneAndNoTapCountsInIt() {
    TapRace round = started("solo", 3);
    assertThat(race.viewFor(round, new Viewer.Spectator()).countdown()).isEqualTo(3);
    assertThat(race.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(race.wakeUpAt(round)).contains(START.plusSeconds(1));

    TapRace two = race.handle(round, new WakeUp(START.plusSeconds(1))).state();
    assertThat(race.viewFor(two, new Viewer.Spectator()).countdown()).isEqualTo(2);
    TapRace one = race.handle(two, new WakeUp(START.plusSeconds(2))).state();
    assertThat(race.viewFor(one, new Viewer.Spectator()).countdown()).isEqualTo(1);
    assertThat(race.wakeUpAt(one)).isEmpty();

    TapRace running = race.handle(one, new TimeUp(START.plusSeconds(3))).state();
    TapRaceView view = race.viewFor(running, new Viewer.Player(ANNA, Team.RED));
    assertThat(view.phase()).isEqualTo("running");
    assertThat(view.lanes()).extracting(TapRaceLane::taps).containsOnly(0);
    assertThat(view.me()).isEqualTo("Anna");
    assertThat(race.timeLimit(running).orElseThrow().end()).isEqualTo(START.plusSeconds(18));
    assertThat(race.allows(running, ANNA, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void tapsCountThroughTheLimitAndStopAtTheFinish() {
    TapRace round = running(started("solo", 1));
    round = tap(round, ANNA, 30, 500).state();
    assertThat(tapsOf(round, ANNA)).isEqualTo(7);

    round = tapTo(round, ANNA, 118, 500);
    RoundStep<TapRace> step = tap(round, ANNA, 5, 12_000);

    assertThat(tapsOf(step.state(), ANNA)).isEqualTo(120);
    assertThat(step.effects())
        .extracting(RoundEffect::content)
        .contains(new TapRaceFinished("Anna", Team.RED, 1));
    assertThat(race.allows(step.state(), ANNA, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aWrongReportIsRejected() {
    TapRace round = running(started("solo", 1));

    for (RoundInput input :
        List.of(
            new RoundInput("tap", null),
            new RoundInput("tap", 0),
            new RoundInput("tap", 31),
            new RoundInput("build", 3))) {
      assertThatThrownBy(() -> race.checkInput(round, ANNA, RoundAction.SUGGEST, input))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Diesen Spielzug gibt es nicht.");
    }
  }

  @Test
  void theRaceEndsWhenEveryoneIsInAndTheNextHeatStartsAtZero() {
    TapRace round = running(started("solo", 2));
    for (Nickname player : List.of(BEN, ANNA, CARLA, DIRK)) {
      round = tapTo(round, player, 120, 0);
    }
    assertThat(round.phase()).isInstanceOf(TapRacePhase.HeatResult.class);
    TapRaceView result = race.viewFor(round, new Viewer.Spectator());
    assertThat(result.places()).hasSize(4);
    assertThat(result.standings()).extracting(TapRaceView.TapRaceStanding::points).containsOnly(20);

    Instant end = race.timeLimit(round).orElseThrow().end();
    TapRace next = race.handle(round, new TimeUp(end)).state();

    assertThat(next.heat()).isEqualTo(2);
    assertThat(next.phase()).isInstanceOf(TapRacePhase.Countdown.class);
    assertThat(next.lanes()).extracting(Lane::taps).containsOnly(0);
  }

  @Test
  void afterTheLastHeatTheFinalResultStandsAndTheBetterAverageGetsThePoints() {
    TapRace round = running(started("solo", 1));
    round = tapTo(round, ANNA, 120, 0);
    round = tapTo(round, BEN, 100, 0);
    round = tapTo(round, CARLA, 90, 0);
    round = race.handle(round, new TimeUp(race(15_000))).state();
    RoundStep<TapRace> last = race.handle(round, new TimeUp(race(20_000)));

    assertThat(last.state().phase()).isInstanceOf(TapRacePhase.FinalResult.class);
    assertThat(last.effects())
        .extracting(RoundEffect::content)
        .containsExactly(new TapRaceOver(List.of(Team.RED)));
    assertThat(race.timeLimit(last.state()).orElseThrow().end()).isEqualTo(race(28_000));
    assertThat(race.pointsOnceOver(last.state())).isEmpty();

    TapRace over = race.handle(last.state(), new TimeUp(race(28_000))).state();
    assertThat(race.pointsOnceOver(over)).contains(Map.of(Team.RED, 20, Team.BLUE, 0));
  }

  @Test
  void inTheRelayOnlyTheRunnerTapsAndTheNextTakesOverAtTheChange() {
    TapRace round = running(started("relay", 2));
    TapRaceView view = race.viewFor(round, new Viewer.Spectator());
    assertThat(view.lanes())
        .extracting(TapRaceLane::owner, TapRaceLane::runner, TapRaceLane::nextRunner)
        .containsExactly(tuple("RED", "Anna", "Ben"), tuple("BLUE", "Carla", "Dirk"));
    assertThat(view.legLength()).isEqualTo(60);
    assertThat(race.allows(round, BEN, RoundAction.SUGGEST)).isFalse();

    round = tapTo(round, ANNA, 58, 0);
    RoundStep<TapRace> step = tap(round, ANNA, 4, 9_000);

    assertThat(step.state().lanes().getFirst().taps()).isEqualTo(60);
    assertThat(step.effects())
        .extracting(RoundEffect::content)
        .containsExactly(new TapRaceHandedOver(Team.RED, "Anna", "Ben"));
    assertThat(race.allows(step.state(), ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(race.allows(step.state(), BEN, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void theSecondRelayHeatStartsWithTheNextPlayer() {
    TapRace round = running(started("relay", 2));
    round = race.handle(round, new TimeUp(race(20_000))).state();
    round = race.handle(round, new TimeUp(race(25_000))).state();

    assertThat(round.lanes().getFirst().runners()).containsExactly(BEN, ANNA);
  }

  @Test
  void aRemovedRunnerIsReplacedAtOnceAndARemovedLastPlayerEndsTheRace() {
    TapRace relay = running(started("relay", 1));
    relay = tapTo(relay, CARLA, 25, 0);

    TapRace without = race.handle(relay, new PlayerLeft(CARLA, race(3_000))).state();

    assertThat(without.lanes().get(1).taps()).isEqualTo(25);
    assertThat(without.lanes().get(1).runner()).contains(DIRK);

    TapRace solo = running(started("solo", 1));
    for (Nickname player : List.of(ANNA, BEN, CARLA)) {
      solo = tapTo(solo, player, 120, 0);
    }
    TapRace ended = race.handle(solo, new PlayerLeft(DIRK, race(12_000))).state();

    assertThat(ended.phase()).isInstanceOf(TapRacePhase.HeatResult.class);
    assertThat(ended.lanes()).extracting(Lane::owner).doesNotContain("Dirk");
  }

  @Test
  void aRunningRoundSurvivesBeingSavedAndRead() {
    TapRace round = tapTo(running(started("relay", 2)), ANNA, 30, 0);

    TapRace read = JSON.readValue(JSON.writeValueAsString(round), TapRace.class);

    assertThat(read).isEqualTo(round);
  }
}

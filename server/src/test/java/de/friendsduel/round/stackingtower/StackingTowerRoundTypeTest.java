package de.friendsduel.round.stackingtower;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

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
import de.friendsduel.round.stackingtower.StackingPhase.Closing;
import de.friendsduel.round.stackingtower.StackingPhase.Over;
import de.friendsduel.round.stackingtower.StackingPhase.Result;
import de.friendsduel.round.stackingtower.StackingTowerEffect.BrickDropped;
import de.friendsduel.round.stackingtower.StackingTowerEffect.BrickExpired;
import de.friendsduel.round.stackingtower.StackingTowerEffect.TowerFinished;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class StackingTowerRoundTypeTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-19T20:00:00Z");

  /** The building time begins after the countdown. */
  private static final Instant ANCHOR = START.plusSeconds(3);

  private static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final StackingTowerSettings SETTINGS = new StackingTowerSettings(60, 20, 5);

  private final StackingTowerRoundType tower = new StackingTowerRoundType();

  private StackingTower building(Map<Team, List<Nickname>> teams, StackingTowerSettings settings) {
    StackingTower round = tower.start(settings, new RoundStart(teams, START, 7));
    return tower.handle(round, new TimeUp(ANCHOR)).state();
  }

  private StackingTower building() {
    return building(FOUR, SETTINGS);
  }

  private static Instant at(long millis) {
    return ANCHOR.plusMillis(millis);
  }

  private RoundStep<StackingTower> drop(
      StackingTower round, Nickname player, int number, int duration, long arrivesMillis) {
    return tower.handle(
        round,
        new PlayerActed(
            player, RoundAction.BUZZ, new RoundInput(null, number, duration), at(arrivesMillis)));
  }

  private void check(StackingTower round, Nickname player, Integer number, Integer duration) {
    tower.checkInput(round, player, RoundAction.BUZZ, new RoundInput(null, number, duration));
  }

  private static List<Record> shown(RoundStep<StackingTower> step) {
    return step.effects().stream().map(e -> ((RoundEffect.ForEveryone) e).content()).toList();
  }

  /** A state with given towers, Anna at turn for red and Carla for blue unless set. */
  private static StackingTower with(StackingTower round, Tower red, Tower blue) {
    Map<Team, Tower> towers = new EnumMap<>(Team.class);
    towers.put(Team.RED, red);
    towers.put(Team.BLUE, blue);
    return new StackingTower(
        round.settings(),
        round.teams(),
        round.removed(),
        round.phase(),
        round.anchor(),
        Map.copyOf(towers));
  }

  private static List<Brick> bricks(int count, int perfect) {
    List<Brick> all = new ArrayList<>();
    for (int i = 0; i < count; i++) {
      all.add(new Brick(30, 40, i < perfect));
    }
    return all;
  }

  @Test
  void aNewEntryHasSixtySecondsTwentyPointsAndABonusOfFive() {
    assertThat(tower.defaultSettings()).isEqualTo(new StackingTowerSettings(60, 20, 5));
    assertThat(tower.id()).isEqualTo("stackingTower");
    assertThat(tower.name()).isEqualTo("Stapelturm");
    assertThat(tower.presentation().description())
        .isEqualTo(
            "Ein Stein pendelt über dem Turm, ein Tipp lässt ihn fallen. Was übersteht, wird abgeschnitten. Der höhere Turm gewinnt.");
  }

  @Test
  void invalidSettingsAreRejectedWithTheReason() {
    assertThatThrownBy(() -> new StackingTowerSettings(29, 20, 5))
        .hasMessage("Die Bauzeit muss zwischen 30 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new StackingTowerSettings(181, 20, 5))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new StackingTowerSettings(60, 0, 5))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new StackingTowerSettings(60, 101, 5))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new StackingTowerSettings(60, 20, 21))
        .hasMessage("Der Bonus muss zwischen 0 und 20 liegen.");
  }

  @Test
  void theCountdownShowsBothBasesWithoutASwingingBrick() {
    StackingTower round = tower.start(SETTINGS, new RoundStart(FOUR, START, 7));

    assertThat(tower.timeLimit(round).orElseThrow().end()).isEqualTo(ANCHOR);
    assertThat(tower.signalAt(round)).isEmpty();
    StackingTowerView view = tower.viewFor(round, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo("countdown");
    assertThat(view.towers()).allSatisfy(t -> assertThat(t.swing()).isNull());
  }

  @Test
  void theBuildingTimeStartsTheFirstBrickOfBothTeamsAtTheAnchor() {
    StackingTower round = building();

    assertThat(tower.signalAt(round)).contains(ANCHOR);
    assertThat(tower.timeLimit(round).orElseThrow().end()).isEqualTo(ANCHOR.plusSeconds(60));
    assertThat(round.towerOf(Team.RED).swing()).isEqualTo(new PendingBrick(1, ANNA, 0));
    assertThat(round.towerOf(Team.BLUE).swing()).isEqualTo(new PendingBrick(1, CARLA, 0));
    assertThat(tower.wakeUpAt(round)).contains(at(9_000));
  }

  @Test
  void withOnlyRedPlayingOnlyRedGetsABrick() {
    StackingTower round = building(Map.of(Team.RED, List.of(ANNA, BEN)), SETTINGS);

    assertThat(round.towerOf(Team.RED).swing()).isNotNull();
    assertThat(round.towerOf(Team.BLUE).swing()).isNull();
    assertThat(round.towerOf(Team.BLUE).height()).isZero();
  }

  @Test
  void thePlayersTakeTurnsWithinTheTeam() {
    StackingTower round = building();
    round = drop(round, ANNA, 1, 1033, 1_100).state();
    assertThat(round.towerOf(Team.RED).swing()).isEqualTo(new PendingBrick(2, BEN, 1_800));
    round = drop(round, BEN, 2, 0, 1_900).state();
    assertThat(round.towerOf(Team.RED).swing().player()).isEqualTo(ANNA);
    assertThat(round.towerOf(Team.BLUE).swing()).isEqualTo(new PendingBrick(1, CARLA, 0));
  }

  @Test
  void onlyThePlayerAtTurnMayDrop() {
    StackingTower round = building();

    assertThat(tower.allows(round, ANNA, RoundAction.BUZZ)).isTrue();
    assertThat(tower.allows(round, BEN, RoundAction.BUZZ)).isFalse();
    assertThat(tower.allows(round, CARLA, RoundAction.BUZZ)).isTrue();
    assertThat(tower.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(drop(round, BEN, 1, 1000, 1100).state()).isEqualTo(round);
  }

  @Test
  void aPerfectBrickSitsExactlyAndBringsTheHeightToOne() {
    RoundStep<StackingTower> step = drop(building(), ANNA, 1, 1033, 1_200);

    Tower red = step.state().towerOf(Team.RED);
    assertThat(red.bricks()).containsExactly(new Brick(30, 40, true));
    assertThat(shown(step))
        .containsExactly(new BrickDropped(Team.RED, "Anna", "perfect", 31, 40, 31, 0, 1));
  }

  @Test
  void anOverhangIsCutOff() {
    RoundStep<StackingTower> step = drop(building(), ANNA, 1, 1100, 1_200);

    assertThat(step.state().towerOf(Team.RED).bricks()).containsExactly(new Brick(33, 37, false));
    assertThat(shown(step))
        .containsExactly(new BrickDropped(Team.RED, "Anna", "cut", 33, 40, 70, 3, 1));
  }

  @Test
  void aBrickAsFarOffAsItIsWideFallsAndTheNextPlayerIsAtTurn() {
    StackingTower round = building();
    round =
        with(
            round,
            new Tower(
                Team.RED, List.of(new Brick(30, 10, false)), 1, new PendingBrick(2, BEN, 0), 2),
            round.towerOf(Team.BLUE));

    RoundStep<StackingTower> step = drop(round, BEN, 2, 0, 200);

    Tower red = step.state().towerOf(Team.RED);
    assertThat(red.height()).isEqualTo(1);
    assertThat(red.swing()).isEqualTo(new PendingBrick(3, ANNA, 900));
    assertThat(shown(step))
        .containsExactly(new BrickDropped(Team.RED, "Ben", "miss", 90, 10, 90, 10, 1));
  }

  @Test
  void aLateTapCountsWhereThePlayerSawIt() {
    // Anna's connection takes 400 ms: the drop arrives at 1500 ms but counts with 1100 ms.
    StackingTower slow = drop(building(), ANNA, 1, 1100, 1_500).state();
    StackingTower fast = drop(building(), ANNA, 1, 1100, 1_100).state();

    assertThat(slow.towerOf(Team.RED).bricks()).isEqualTo(fast.towerOf(Team.RED).bricks());
    assertThat(slow.towerOf(Team.RED).bricks().getFirst().position()).isEqualTo(33);
  }

  @Test
  void aSecondTapForTheSameBrickIsRejected() {
    StackingTower round = drop(building(), ANNA, 1, 1100, 1_200).state();
    round = drop(round, BEN, 2, 500, 2_400).state();
    StackingTower afterBen = round;

    assertThatThrownBy(() -> check(afterBen, ANNA, 1, 1000))
        .hasMessage("Dieser Stein ist schon gefallen.");
    assertThat(drop(afterBen, ANNA, 1, 1000, 2_500).state()).isEqualTo(afterBen);
  }

  @Test
  void aTapWithoutADurationOrWithAnImpossibleOneIsRejected() {
    StackingTower round = building();

    assertThatThrownBy(() -> check(round, ANNA, 1, null))
        .hasMessage("Bitte nutze den Knopf der Runde.");
    assertThatThrownBy(() -> check(round, ANNA, 1, -1))
        .hasMessage("Diese Zeit kann nicht stimmen.");
    assertThatThrownBy(() -> check(round, ANNA, 1, 8_001))
        .hasMessage("Diese Zeit kann nicht stimmen.");
    check(round, ANNA, 1, 8_000);
  }

  @Test
  void aDurationFromTheFutureDoesNotCount() {
    StackingTower round = building();

    assertThat(drop(round, ANNA, 1, 4_000, 2_000).state()).isEqualTo(round);
  }

  @Test
  void aTapJustBeforeTheThinkingTimeEndsStillCounts() {
    StackingTower round = drop(building(), ANNA, 1, 1100, 1_200).state();
    // Ben's brick swings from 1900 ms; he taps at 7900 ms of it, it arrives at 8600 ms.
    RoundStep<StackingTower> step = drop(round, BEN, 2, 7_900, 1_900 + 8_600);

    assertThat(step.state().towerOf(Team.RED).numbered()).isEqualTo(3);
    assertThat(shown(step)).hasSize(1);
  }

  @Test
  void aBrickWithoutATapExpiresNineSecondsAfterItBeganToSwing() {
    StackingTower round = building();
    assertThat(tower.handle(round, new WakeUp(at(8_999))).state()).isEqualTo(round);

    RoundStep<StackingTower> step = tower.handle(round, new WakeUp(at(9_000)));

    assertThat(step.state().towerOf(Team.RED).height()).isZero();
    assertThat(step.state().towerOf(Team.RED).swing()).isEqualTo(new PendingBrick(2, BEN, 9_700));
    assertThat(step.state().towerOf(Team.BLUE).swing()).isEqualTo(new PendingBrick(2, DIRK, 9_700));
    assertThat(shown(step))
        .containsExactly(new BrickExpired(Team.RED, "Anna"), new BrickExpired(Team.BLUE, "Carla"));
  }

  @Test
  void noNewBrickBeginsAfterTheBuildingTime() {
    StackingTower round = building();
    round =
        with(
            round,
            new Tower(Team.RED, List.of(), 0, new PendingBrick(30, ANNA, 59_000), 30),
            round.towerOf(Team.BLUE));

    Tower red = drop(round, ANNA, 30, 500, 59_500).state().towerOf(Team.RED);

    assertThat(red.swing()).isNull();
    assertThat(red.turn()).isEqualTo(1);
  }

  @Test
  void aTapFromWithinTheBuildingTimeCountsInTheClosingSecond() {
    StackingTower round = building();
    round =
        with(
            round,
            new Tower(Team.RED, List.of(), 0, null, 9),
            new Tower(Team.BLUE, List.of(), 0, new PendingBrick(9, CARLA, 58_000), 9));
    StackingTower closing = tower.handle(round, new TimeUp(at(60_000))).state();
    assertThat(closing.phase()).isEqualTo(new Closing(at(61_000)));
    assertThat(tower.timeLimit(closing)).isEmpty();
    assertThat(tower.wakeUpAt(closing)).contains(at(61_000));

    check(closing, CARLA, 9, 1_900);
    StackingTower dropped = drop(closing, CARLA, 9, 1_900, 60_300).state();
    assertThat(dropped.towerOf(Team.BLUE).height()).isEqualTo(1);

    assertThatThrownBy(() -> check(closing, CARLA, 9, 2_200)).hasMessage("Die Bauzeit ist vorbei.");
  }

  @Test
  void afterTheClosingSecondTheResultShowsEightSecondsThenTheRoundEnds() {
    StackingTower round = building();
    round =
        with(
            round,
            new Tower(Team.RED, bricks(11, 2), 0, null, 14),
            new Tower(Team.BLUE, bricks(9, 1), 0, null, 12));
    StackingTower closing = tower.handle(round, new TimeUp(at(60_000))).state();

    RoundStep<StackingTower> result = tower.handle(closing, new WakeUp(at(61_000)));

    assertThat(result.state().phase()).isInstanceOf(Result.class);
    assertThat(tower.timeLimit(result.state()).orElseThrow().end()).isEqualTo(at(69_000));
    assertThat(shown(result)).containsExactly(new TowerFinished(List.of(Team.RED)));
    StackingTowerView view = tower.viewFor(result.state(), new Viewer.Spectator());
    assertThat(view.points()).containsExactly(30, 5);
    assertThat(tower.signalAt(result.state())).isEmpty();

    StackingTower over = tower.handle(result.state(), new TimeUp(at(69_000))).state();
    assertThat(over.phase()).isEqualTo(new Over(List.of(Team.RED)));
    assertThat(tower.pointsOnceOver(over)).contains(Map.of(Team.RED, 30, Team.BLUE, 5));
  }

  @Test
  void equalTowersBothWinAndANoBonusSettingGivesNoBonus() {
    StackingTower round = building();
    StackingTower tie =
        with(
            round,
            new Tower(Team.RED, bricks(7, 0), 0, null, 7),
            new Tower(Team.BLUE, bricks(7, 0), 0, null, 7));
    assertThat(StackingTowerScoring.pointsOf(tie, Team.RED)).isEqualTo(20);
    assertThat(StackingTowerScoring.pointsOf(tie, Team.BLUE)).isEqualTo(20);

    StackingTower noBonus = building(FOUR, new StackingTowerSettings(60, 20, 0));
    noBonus =
        with(
            noBonus,
            new Tower(Team.RED, bricks(4, 3), 0, null, 4),
            new Tower(Team.BLUE, bricks(5, 0), 0, null, 5));
    assertThat(StackingTowerScoring.pointsOf(noBonus, Team.RED)).isZero();
    assertThat(StackingTowerScoring.pointsOf(noBonus, Team.BLUE)).isEqualTo(20);
  }

  @Test
  void aRemovedPlayerAtTurnHandsOverToTheNextAndTheTowerStays() {
    StackingTower round = building();
    round =
        with(
            round,
            new Tower(Team.RED, bricks(6, 0), 1, new PendingBrick(7, BEN, 10_000), 7),
            round.towerOf(Team.BLUE));

    StackingTower without = tower.handle(round, new PlayerLeft(BEN, at(11_000))).state();

    Tower red = without.towerOf(Team.RED);
    assertThat(red.height()).isEqualTo(6);
    assertThat(red.swing()).isEqualTo(new PendingBrick(7, ANNA, 11_700));
    StackingTower next = drop(without, ANNA, 7, 300, 12_100).state();
    assertThat(next.towerOf(Team.RED).swing().player()).isEqualTo(ANNA);
  }

  @Test
  void whenTheLastPlayerOfATeamLeavesItsTowerStillCounts() {
    StackingTower round =
        building(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA)), SETTINGS);
    round =
        with(
            round,
            round.towerOf(Team.RED),
            new Tower(Team.BLUE, bricks(8, 0), 0, new PendingBrick(9, CARLA, 20_000), 9));

    StackingTower without = tower.handle(round, new PlayerLeft(CARLA, at(21_000))).state();

    assertThat(without.towerOf(Team.BLUE).swing()).isNull();
    assertThat(without.towerOf(Team.BLUE).height()).isEqualTo(8);
    assertThat(StackingTowerScoring.winners(without)).containsExactly(Team.BLUE);
  }

  @Test
  void theViewShowsBothTowersWhoIsAtTurnAndTheSwingAfterTheAnchor() {
    StackingTower round = drop(building(), ANNA, 1, 1100, 1_200).state();

    StackingTowerView view = tower.viewFor(round, new Viewer.Player(BEN, Team.RED));

    assertThat(view.phase()).isEqualTo("building");
    assertThat(view.me()).isEqualTo("Ben");
    assertThat(view.myTeam()).isEqualTo(Team.RED);
    assertThat(view.buildEndMillis()).isEqualTo(60_000);
    assertThat(view.rules().thinkingMillis()).isEqualTo(8_000);
    StackingTowerView.StackingTowerTower red = view.towers().getFirst();
    assertThat(red.team()).isEqualTo(Team.RED);
    assertThat(red.height()).isEqualTo(1);
    assertThat(red.atTurn()).isEqualTo("Ben");
    assertThat(red.nextUp()).isEqualTo("Anna");
    assertThat(red.swing())
        .isEqualTo(new StackingTowerView.StackingTowerSwing(2, "Ben", 37, 1_900, 1));
    assertThat(view.towers().get(1).atTurn()).isEqualTo("Carla");
    assertThat(tower.viewFor(round, new Viewer.Spectator()).me()).isNull();
  }

  @Test
  void aRoundSurvivesARestart() {
    StackingTower round = drop(building(), ANNA, 1, 1033, 1_200).state();

    StackingTower read = JSON.readValue(JSON.writeValueAsString(round), StackingTower.class);

    assertThat(read).isEqualTo(round);
    assertThat(tower.wakeUpAt(read)).isEqualTo(tower.wakeUpAt(round));
  }

  @Test
  void aLatePlayerIsNeverAtTurn() {
    StackingTower round = building();
    Nickname fritz = new Nickname("Fritz");
    assertThat(tower.allows(round, fritz, RoundAction.BUZZ)).isFalse();
    assertThat(drop(round, fritz, 1, 500, 600).state()).isEqualTo(round);
    assertThat(round.removed()).isEqualTo(Set.of());
  }
}

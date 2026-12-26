package de.friendsduel.round.snowballfight;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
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
import de.friendsduel.round.snowballfight.SnowballFightEffect.BigHit;
import de.friendsduel.round.snowballfight.SnowballFightEffect.GiantCaught;
import de.friendsduel.round.snowballfight.SnowballFightEffect.SnowballEnded;
import de.friendsduel.round.snowballfight.SnowballFightEffect.WallFell;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Playing;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.UnaryOperator;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import tools.jackson.databind.json.JsonMapper;

class SnowballFightRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Instant START = Instant.parse("2026-12-26T19:00:00Z");
  private static final Instant FIGHT = START.plusSeconds(5);

  private final SnowballFightRoundType type = new SnowballFightRoundType();

  private SnowballFight started(long seed, Map<Team, List<Nickname>> teams) {
    return type.start(type.defaultSettings(), new RoundStart(teams, START, seed));
  }

  /** Red is on the left with Anna and Ben, blue on the right with Carla. */
  private SnowballFight playing() {
    Map<Team, List<Nickname>> teams =
        Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA));
    SnowballFight ready =
        LongStream.range(0, 50)
            .mapToObj(seed -> started(seed, teams))
            .filter(round -> round.left() == Team.RED)
            .findFirst()
            .orElseThrow();
    return type.handle(ready, new TimeUp(FIGHT)).state();
  }

  /** A field without walls and balloons, on which Carla stands straight across from Anna. */
  private SnowballFight open() {
    SnowballFight round = playing();
    for (SnowWall wall : round.walls()) {
      round = round.withWall(new SnowWall(wall.id(), wall.team(), wall.x(), wall.z(), 0));
    }
    double z = placed(round, ANNA).walk().zAt(0);
    return moved(round, CARLA, 19, z);
  }

  private static SnowballFight moved(SnowballFight round, Nickname player, double x, double z) {
    return round.changing(
        player, before -> before.walking(Walk.standing(x, z, before.walk().leftSide()), 0));
  }

  private static Thrower placed(SnowballFight round, Nickname player) {
    return round.thrower(player).orElseThrow();
  }

  private static SnowballFight giving(SnowballFight round, Nickname player, SnowballKind... balls) {
    UnaryOperator<Thrower> given =
        old ->
            new Thrower(
                old.player(),
                old.team(),
                old.walk(),
                List.of(balls),
                old.duckedAt(),
                old.frozenUntil(),
                old.points(),
                old.hits(),
                old.throwsMade(),
                old.lastMove());
    return round.changing(player, given);
  }

  private RoundStep<SnowballFight> does(
      SnowballFight round, Nickname player, String command, int time) {
    return type.handle(
        round,
        new PlayerActed(
            player,
            RoundAction.SUGGEST,
            new RoundInput(command, null, time),
            FIGHT.plusMillis(time + 40)));
  }

  /** A throw at a player who stands so far away. */
  private static String throwOver(double distance, SnowballKind kind) {
    return "throw %s 0 400 %d".formatted(kind, SnowballBots.powerFor(distance, 400));
  }

  /** Lets the ball in the air hold, whatever chance says. */
  private static SnowballFight holding(SnowballFight round, Integer fallsApartAt) {
    Snowball ball = round.flying().getLast();
    return round
        .withoutBall(ball)
        .withThrown(
            new Snowball(
                ball.id(),
                ball.nickname(),
                ball.team(),
                ball.kind(),
                ball.thrownAt(),
                ball.x(),
                ball.z(),
                ball.height(),
                ball.speedX(),
                ball.speedZ(),
                ball.speedUp(),
                fallsApartAt));
  }

  private record Outcome(SnowballFight round, List<Object> told) {
    SnowballEnded end() {
      return told.stream()
          .filter(SnowballEnded.class::isInstance)
          .map(SnowballEnded.class::cast)
          .findFirst()
          .orElseThrow();
    }
  }

  /** Goes on until no ball is in the air any more. */
  private Outcome landed(SnowballFight round) {
    List<Object> told = new ArrayList<>();
    SnowballFight now = round;
    for (Optional<Instant> next = type.wakeUpAt(now); next.isPresent(); next = type.wakeUpAt(now)) {
      RoundStep<SnowballFight> step = type.handle(now, new WakeUp(next.get()));
      step.effects().stream().map(RoundEffect::content).forEach(told::add);
      now = step.state();
    }
    return new Outcome(now, told);
  }

  private Outcome annaHitsCarla(SnowballFight round, SnowballKind kind, int time) {
    double distance = placed(round, CARLA).walk().xAt(time) - placed(round, ANNA).walk().xAt(time);
    SnowballFight armed = giving(round, ANNA, kind);
    return landed(holding(does(armed, ANNA, throwOver(distance, kind), time).state(), null));
  }

  @Test
  void isOfferedWithNinetySecondsTenPointsAndGiants() {
    assertThat(type.id()).isEqualTo("snowballFight");
    assertThat(type.defaultSettings()).isEqualTo(new SnowballFightSettings(90, 10, true));
    assertThatThrownBy(() -> new SnowballFightSettings(29, 10, true))
        .hasMessage("Die Zeit muss zwischen 30 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new SnowballFightSettings(90, 101, true))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
  }

  @Test
  void chanceDecidesWhichTeamStandsOnWhichSide() {
    Map<Team, List<Nickname>> teams = Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA));

    long redOnTheLeft =
        LongStream.range(0, 200).filter(seed -> started(seed, teams).left() == Team.RED).count();

    assertThat(redOnTheLeft).isBetween(60L, 140L);
    assertThat(started(7, teams)).isEqualTo(started(7, teams));
  }

  @Test
  void theTeamsFaceEachOtherWithTheirPlayersSideBySideAndThreeBallsOfSizeTwo() {
    SnowballFight round = playing();

    assertThat(round.throwers())
        .extracting(thrower -> thrower.walk().x())
        .containsExactly(5.0, 5.0, 19.0);
    assertThat(placed(round, ANNA).walk().z()).isCloseTo(11 / 3.0, within(0.001));
    assertThat(placed(round, BEN).walk().z()).isCloseTo(22 / 3.0, within(0.001));
    assertThat(round.throwers())
        .allSatisfy(thrower ->
            assertThat(thrower.balls())
                .containsExactly(SnowballKind.SIZE_2, SnowballKind.SIZE_2, SnowballKind.SIZE_2));
  }

  @Test
  void aBallFliesAsPhysicsSaysWithoutAir() {
    SnowballFight round = does(open(), ANNA, "throw SIZE_2 0 450 500", 1000).state();
    Snowball ball = round.flying().getFirst();

    double speed = Math.hypot(ball.speedX(), ball.speedUp());
    assertThat(speed).isCloseTo(11.5, within(0.001));
    assertThat(ball.speedX()).isCloseTo(ball.speedUp(), within(0.001));
    double top = 1.6 + ball.speedUp() * ball.speedUp() / (2 * 9.81);
    int topAt = 1000 + (int) Math.round(ball.speedUp() / 9.81 * 1000);
    assertThat(ball.at(topAt).height()).isCloseTo(top, within(0.001));
    assertThat(ball.at(1000 + Snowball.flightMillis(1.6, ball.speedUp())).height())
        .isCloseTo(0, within(0.02));
  }

  @Test
  void aThrowAsideGoesAsideAndTheRightTeamThrowsToTheLeft() {
    Snowball anna = does(open(), ANNA, "throw SIZE_2 300 0 500", 0).state().flying().getFirst();
    Snowball carla = does(open(), CARLA, "throw SIZE_2 300 0 500", 0).state().flying().getFirst();

    assertThat(Math.toDegrees(Math.atan2(anna.speedZ(), anna.speedX())))
        .isCloseTo(30, within(0.01));
    assertThat(carla.speedX()).isCloseTo(-anna.speedX(), within(0.001));
    assertThat(carla.speedZ()).isCloseTo(anna.speedZ(), within(0.001));
  }

  @ParameterizedTest
  @CsvSource({
    "SIZE_1, 1, 1100",
    "SIZE_2, 2, 1600",
    "SIZE_3, 3, 2100",
    "SIZE_4, 4, 2600",
    "SIZE_5, 5, 3100",
    "GIANT, 5, 3100"
  })
  void aLargerBallBringsMorePointsAndFreezesLonger(SnowballKind kind, int points, int frozen) {
    Outcome outcome = annaHitsCarla(open(), kind, 1000);

    SnowballEnded end = outcome.end();
    assertThat(end.end()).isEqualTo(SnowballEnd.HIT);
    assertThat(end.target()).isEqualTo("Carla");
    assertThat(end.points()).isEqualTo(points);
    assertThat(placed(outcome.round(), ANNA).points()).isEqualTo(points);
    assertThat(placed(outcome.round(), CARLA).frozenUntil()).isEqualTo(end.time() + frozen);
    assertThat(outcome.told().contains(new BigHit("Anna", Team.RED, "Carla")))
        .isEqualTo(points >= 4);
  }

  @Test
  void aLargerBallFallsApartMoreOftenAndTheGiantNever() {
    SnowballFight round = open();
    List<Integer> fallen =
        Arrays.stream(SnowballKind.values()).map(kind -> fallenOfTwoThousand(round, kind)).toList();

    assertThat(fallen.subList(0, 5)).isSorted();
    assertThat(fallen.get(0)).isBetween(60, 140);
    assertThat(fallen.get(4)).isBetween(900, 1100);
    assertThat(fallen.get(5)).isZero();
  }

  private static int fallenOfTwoThousand(SnowballFight round, SnowballKind kind) {
    SnowballCommand.Throw aimed = new SnowballCommand.Throw(kind, 0, 400, 700);
    SnowballFight next = round;
    int fallen = 0;
    for (int count = 0; count < 2000; count++) {
      Snowball ball = Flight.started(next, placed(round, ANNA), aimed, 0);
      fallen += ball.fallsApartAt() == null ? 0 : 1;
      next = next.withThrown(ball).withoutBall(ball);
    }
    return fallen;
  }

  @Test
  void aBallThatFallsApartDoesNothing() {
    SnowballFight round = giving(open(), ANNA, SnowballKind.SIZE_5);
    SnowballFight thrown = does(round, ANNA, throwOver(14, SnowballKind.SIZE_5), 1000).state();

    Outcome outcome = landed(holding(thrown, 1700));

    assertThat(outcome.end().end()).isEqualTo(SnowballEnd.FELL_APART);
    assertThat(outcome.end().time()).isEqualTo(1700);
    assertThat(outcome.end().height()).isGreaterThan(1);
    assertThat(placed(outcome.round(), CARLA).frozenUntil()).isZero();
    assertThat(placed(outcome.round(), ANNA).points()).isZero();
  }

  @Test
  void whoIsFrozenCanDoNothingAndIsSafeForAMomentAfterwards() {
    SnowballFight hit = annaHitsCarla(open(), SnowballKind.SIZE_2, 0).round();
    int frozenUntil = placed(hit, CARLA).frozenUntil();

    assertThat(does(hit, CARLA, "walk 90", frozenUntil - 100).state()).isEqualTo(hit);
    assertThat(does(hit, CARLA, "throw SIZE_2 0 400 500", frozenUntil - 100).state())
        .isEqualTo(hit);
    assertThat(does(hit, CARLA, "duck", frozenUntil).state()).isNotEqualTo(hit);

    Outcome again = annaHitsCarla(hit, SnowballKind.SIZE_2, frozenUntil - 800);
    assertThat(again.end().end()).isEqualTo(SnowballEnd.HARMLESS);
    assertThat(placed(again.round(), ANNA).points()).isEqualTo(2);
  }

  @Test
  void playersWalkVerySlowlyAndStayInTheirPartOfTheField() {
    SnowballFight round = does(open(), ANNA, "walk 0", 1000).state();
    Walk walk = placed(round, ANNA).walk();

    assertThat(walk.xAt(1000)).isEqualTo(5);
    assertThat(walk.xAt(3000)).isEqualTo(6);
    assertThat(walk.xAt(60_000)).isEqualTo(8.2);
    assertThat(placed(does(round, ANNA, "stop", 2000).state(), ANNA).walk().xAt(9000))
        .isEqualTo(5.5);

    Walk forward = placed(does(open(), ANNA, "walk 90", 0).state(), ANNA).walk();
    assertThat(forward.zAt(2000) - forward.zAt(0)).isCloseTo(1, within(0.001));
    assertThat(forward.zAt(60_000)).isEqualTo(10.4);
    Walk back = placed(does(open(), CARLA, "walk 180", 0).state(), CARLA).walk();
    assertThat(back.xAt(60_000)).isCloseTo(15.8, within(0.001));
  }

  @Test
  void whoThrowsStandsStillUntilTheOwnBallIsGone() {
    SnowballFight walking = does(open(), ANNA, "walk 90", 0).state();
    SnowballFight thrown = does(walking, ANNA, throwOver(14, SnowballKind.SIZE_2), 1000).state();
    Walk walk = placed(thrown, ANNA).walk();

    assertThat(walk.isStanding()).isTrue();
    assertThat(walk.zAt(1800)).isEqualTo(walk.zAt(1000));
    for (String command : List.of("walk 0", "duck", "throw SIZE_2 0 400 500")) {
      assertThat(does(thrown, ANNA, command, 1300).state()).isEqualTo(thrown);
    }

    SnowballFight after = landed(thrown).round();
    int free = placed(after, ANNA).lastMove();
    assertThat(placed(does(after, ANNA, "walk 0", free).state(), ANNA).walk().isStanding())
        .isFalse();
  }

  @Test
  void whoWalksAwayInTimeIsNotHit() {
    SnowballFight round = does(open(), CARLA, "walk 90", 0).state();
    String lob = "throw SIZE_2 0 750 %d".formatted(SnowballBots.powerFor(14, 750));

    Outcome outcome = landed(holding(does(round, ANNA, lob, 0).state(), null));

    assertThat(outcome.end().end()).isEqualTo(SnowballEnd.GROUND);
    assertThat(outcome.end().time()).isGreaterThan(2000);
  }

  @Test
  void aBallGrowsWhileItsPlayerDucks() {
    SnowballFight round = giving(open(), ANNA, SnowballKind.SIZE_2);
    SnowballFight ducked = does(round, ANNA, "duck", 1000).state();

    assertThat(ballsAfter(ducked, 1500)).containsExactly(SnowballKind.SIZE_2);
    assertThat(ballsAfter(ducked, 1600)).containsExactly(SnowballKind.SIZE_2, SnowballKind.SIZE_1);
    assertThat(ballsAfter(ducked, 2900)).containsExactly(SnowballKind.SIZE_2, SnowballKind.SIZE_3);
    assertThat(ballsAfter(ducked, 9000)).containsExactly(SnowballKind.SIZE_2, SnowballKind.SIZE_5);
    assertThat(does(ducked, ANNA, "throw SIZE_2 0 400 500", 1200).state()).isEqualTo(ducked);

    SnowballFight full = does(open(), ANNA, "duck", 1000).state();
    assertThat(ballsAfter(full, 4000)).hasSize(3);
  }

  private List<SnowballKind> ballsAfter(SnowballFight ducked, int time) {
    return placed(does(ducked, ANNA, "stand", time).state(), ANNA).balls();
  }

  @Test
  void whoIsHitWhileFormingLosesTheBall() {
    SnowballFight round =
        does(giving(open(), CARLA, SnowballKind.SIZE_1), CARLA, "duck", 0).state();

    Outcome outcome = annaHitsCarla(round, SnowballKind.SIZE_3, 200);

    assertThat(outcome.end().end()).isEqualTo(SnowballEnd.HIT);
    assertThat(placed(outcome.round(), CARLA).duckedAt()).isNull();
    assertThat(placed(outcome.round(), CARLA).balls()).containsExactly(SnowballKind.SIZE_1);
  }

  @Test
  void aWallStopsFlatThrowsUntilItFallsAndLobsGoOverIt() {
    SnowballFight round = playing();
    SnowWall wall = round.walls().stream().filter(each -> each.team() == Team.BLUE).toList().get(1);
    round = moved(moved(round, ANNA, 5, wall.z()), CARLA, 15.8, wall.z());
    round = does(round, CARLA, "duck", 0).state();

    Outcome lob =
        landed(
            holding(
                does(
                        round,
                        ANNA,
                        "throw SIZE_2 0 700 %d".formatted(SnowballBots.powerFor(10.8, 700)),
                        0)
                    .state(),
                null));
    assertThat(lob.end().end()).isEqualTo(SnowballEnd.HIT);

    SnowballFight now = round;
    for (int left : List.of(5, 0)) {
      now = giving(now, ANNA, SnowballKind.SIZE_5);
      int time = placed(now, ANNA).lastMove() + 100;
      Outcome flat = landed(holding(does(now, ANNA, "throw SIZE_5 0 0 1000", time).state(), null));
      assertThat(flat.end().end()).isEqualTo(SnowballEnd.WALL);
      assertThat(flat.end().wall()).isEqualTo(new SnowWall(4, Team.BLUE, 14.8, 5.5, left));
      assertThat(flat.told().contains(new WallFell(Team.BLUE))).isEqualTo(left == 0);
      now = flat.round();
    }
  }

  @Test
  void ballsPassThroughTheOwnTeamAndItsWalls() {
    SnowballFight round = playing();
    SnowWall own = round.walls().stream().filter(each -> each.team() == Team.RED).toList().get(1);
    round = moved(moved(round, ANNA, 3, own.z()), BEN, 5, own.z());
    round = moved(round, CARLA, 19, own.z());

    Outcome outcome = annaHitsCarla(round, SnowballKind.SIZE_2, 0);

    assertThat(outcome.end().target()).isEqualTo("Carla");
  }

  @Test
  void whoHitsTheBalloonGetsAGiantBall() {
    SnowballFight round = playing();
    GiantBalloon balloon = round.balloons().getFirst();
    int thrownAt = balloon.start() + 1500;
    round = moved(round, ANNA, balloon.x() - 6, balloon.z());

    SnowballFight thrown = does(round, ANNA, "throw SIZE_2 0 100 700", thrownAt).state();
    Outcome outcome = landed(holding(thrown, null));

    assertThat(outcome.end().end()).isEqualTo(SnowballEnd.BALLOON);
    assertThat(outcome.told()).contains(new GiantCaught("Anna", Team.RED));
    assertThat(placed(outcome.round(), ANNA).balls())
        .containsExactly(SnowballKind.SIZE_2, SnowballKind.SIZE_2, SnowballKind.GIANT);
    assertThat(outcome.round().balloons().getFirst().caught()).isTrue();
  }

  @Test
  void balloonsCanBeSwitchedOff() {
    RoundStart start =
        new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA)), START, 1);

    assertThat(type.start(new SnowballFightSettings(90, 10, false), start).balloons()).isEmpty();
    assertThat(type.start(type.defaultSettings(), start).balloons()).hasSize(4);
  }

  @Test
  void aLateMessageCountsFromWhenItWasGivenButOnlyALittle() {
    PlayerActed late =
        new PlayerActed(
            ANNA,
            RoundAction.SUGGEST,
            new RoundInput("throw SIZE_2 0 400 500", null, 100),
            FIGHT.plusMillis(2000));

    assertThat(type.handle(open(), late).state().flying().getFirst().thrownAt()).isEqualTo(1500);
  }

  @Test
  void rejectsWhatIsNoCommand() {
    for (String text : List.of("", "fly", "throw SIZE_9 0 0 0", "throw SIZE_2 0 0", "walk x")) {
      assertThatThrownBy(() ->
              type.checkInput(playing(), ANNA, RoundAction.SUGGEST, new RoundInput(text, null, 1)))
          .hasMessage("Das geht bei der Schneeballschlacht nicht.");
    }
    assertThatThrownBy(() ->
            type.checkInput(
                playing(), ANNA, RoundAction.SUGGEST, new RoundInput("duck", null, null)))
        .hasMessage("Das geht bei der Schneeballschlacht nicht.");
  }

  @Test
  void theTeamWithTheBetterAverageGetsThePointsAndADrawGivesThemToBoth() {
    SnowballFight round = playing();
    assertThat(round.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));

    // Two players with 3 points each are not better than one with 4.
    SnowballFight uneven =
        round
            .changing(ANNA, before -> before.rewarded(3))
            .changing(BEN, before -> before.rewarded(3))
            .changing(CARLA, before -> before.rewarded(4));
    assertThat(uneven.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));

    SnowballFight draw = uneven.changing(ANNA, before -> before.rewarded(2));
    assertThat(draw.roundPoints()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  @Test
  void goesThroughItsPhasesAndOnlyWakesUpForBallsInTheAir() {
    SnowballFight round = playing();
    assertThat(type.timeLimit(round).orElseThrow().end()).isEqualTo(FIGHT.plusSeconds(90));
    assertThat(type.signalAt(round)).contains(FIGHT);
    assertThat(type.wakeUpAt(round)).isEmpty();

    SnowballFight thrown = does(round, ANNA, "throw SIZE_2 0 400 500", 1000).state();
    assertThat(type.wakeUpAt(thrown)).contains(FIGHT.plusMillis(1050));

    SnowballFight result = type.handle(thrown, new TimeUp(FIGHT.plusSeconds(90))).state();
    assertThat(result.flying()).isEmpty();
    assertThat(type.viewFor(result, new Viewer.Spectator()).roundPoints()).isNotNull();
    assertThat(type.pointsOnceOver(result)).isEmpty();
    SnowballFight over = type.handle(result, new TimeUp(FIGHT.plusSeconds(100))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void theBallOfARemovedPlayerStillFlies() {
    SnowballFight thrown =
        holding(does(open(), ANNA, throwOver(14, SnowballKind.SIZE_2), 0).state(), null);

    SnowballFight without = type.handle(thrown, new PlayerLeft(ANNA, FIGHT)).state();
    Outcome outcome = landed(without);

    assertThat(outcome.end().end()).isEqualTo(SnowballEnd.HIT);
    assertThat(outcome.round().thrower(ANNA)).isEmpty();
  }

  @Test
  void isTheSameAfterARestart() {
    SnowballFight round = does(playing(), ANNA, "throw SIZE_2 100 400 500", 1000).state();
    round = does(round, BEN, "walk 45", 1000).state();

    assertThat(JSON.readValue(JSON.writeValueAsString(round), SnowballFight.class))
        .isEqualTo(round);
  }

  @Test
  void betterBotsWin() {
    int hard = 0;
    int easy = 0;
    for (int seed = 0; seed < 6; seed++) {
      SnowballFight end = botsFight(seed);
      hard += placed(end, ANNA).points() + placed(end, BEN).points();
      easy += placed(end, CARLA).points() + placed(end, new Nickname("Dora")).points();
    }

    assertThat(easy).isPositive();
    assertThat(hard).isGreaterThan(2 * easy);
  }

  /** Two hard bots against two easy ones. */
  private SnowballFight botsFight(long seed) {
    Nickname dora = new Nickname("Dora");
    SnowballFight round =
        type.handle(
                started(
                    seed, Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, dora))),
                new TimeUp(FIGHT))
            .state();
    while (true) {
      SnowballFight now = round;
      Optional<Instant> wakeUp = type.wakeUpAt(now);
      record Planned(Nickname bot, BotMove move) {}
      Optional<Planned> next =
          now.throwers().stream()
              .flatMap(bot ->
                  type
                      .botMove(
                          now, bot.player(), bot.team() == Team.RED ? BotLevel.HARD : BotLevel.EASY)
                      .map(move -> new Planned(bot.player(), move))
                      .stream())
              .min((one, other) -> one.move().at().compareTo(other.move().at()));
      if (next.isEmpty() && wakeUp.isEmpty()) {
        assertThat(now.phase()).isInstanceOf(Playing.class);
        return now;
      }
      if (next.isEmpty() || wakeUp.isPresent() && !wakeUp.get().isAfter(next.get().move().at())) {
        round = type.handle(now, new WakeUp(wakeUp.orElseThrow())).state();
      } else {
        BotMove move = next.get().move();
        type.checkInput(now, next.get().bot(), move.action(), move.input());
        round =
            type.handle(
                    now, new PlayerActed(next.get().bot(), move.action(), move.input(), move.at()))
                .state();
        assertThat(round).as("a bot's move does something: " + move).isNotEqualTo(now);
      }
    }
  }
}

package de.friendsduel.round.pixelsnakes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import de.friendsduel.round.pixelsnakes.Snake.StartPlace;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class TickTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  private static final Instant START = Instant.parse("2026-12-25T20:00:00Z");
  private static final double RIGHT = 0;
  private static final double DOWN = Math.PI / 2;
  private static final double LEFT = Math.PI;

  /** Far away from everything, so that no new coins come. */
  private static final List<Spot> COINS =
      List.of(
          new Spot(30, 500),
          new Spot(60, 500),
          new Spot(90, 500),
          new Spot(120, 500),
          new Spot(150, 500),
          new Spot(180, 500),
          new Spot(210, 500),
          new Spot(240, 500),
          new Spot(270, 500),
          new Spot(300, 500),
          new Spot(330, 500),
          new Spot(360, 500));

  private static Snake snake(Nickname player, double x, double y, double heading) {
    return Snake.at(new StartPlace(new Spot(x, y), heading), player);
  }

  private static PixelSnakes round(List<Spot> coins, Snake... snakes) {
    return new PixelSnakes(
        new PixelSnakesSettings(120, 20, 5),
        Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA)),
        7,
        Map.of("Anna", "pink", "Carla", "lime"),
        new Arena(840, 560),
        List.of(snakes),
        coins,
        0,
        Set.of(),
        new Playing(new TimeLimit(START, START.plusSeconds(120))));
  }

  private static PixelSnakes after(PixelSnakes round, int ticks) {
    PixelSnakes state = round;
    for (int tick = 0; tick < ticks; tick++) {
      state = Tick.of(state).state();
    }
    return state;
  }

  private static Snake annaIn(PixelSnakes round) {
    return round.snakeOf(ANNA).orElseThrow();
  }

  /** The first crashes within so many ticks. */
  private static List<Crash> crashesIn(PixelSnakes round, int ticks) {
    PixelSnakes state = round;
    for (int tick = 0; tick < ticks; tick++) {
      Tick.Ticked ticked = Tick.of(state);
      if (!ticked.crashes().isEmpty()) {
        return ticked.crashes();
      }
      state = ticked.state();
    }
    return List.of();
  }

  @Test
  void aSnakeGoesStraightAheadAndKeepsItsLength() {
    PixelSnakes round = after(round(COINS, snake(ANNA, 200, 200, RIGHT)), 20);

    assertThat(annaIn(round).head().x()).isCloseTo(254, within(0.1));
    assertThat(annaIn(round).head().y()).isEqualTo(200);
    assertThat(annaIn(round).trail()).hasSize(18);
  }

  @Test
  void aSnakeTurnsToAnyAngleInACurveTheShorterWayRound() {
    Snake anna = snake(ANNA, 200, 200, RIGHT).steered(new Steering(1, 330), 0);

    PixelSnakes one = after(round(COINS, anna), 1);
    assertThat(annaIn(one).heading()).isEqualTo(-0.21);
    PixelSnakes round = after(one, 5);

    assertThat(annaIn(round).heading()).isCloseTo(Math.toRadians(-30), within(0.001));
    assertThat(annaIn(round).head().y()).isLessThan(200);
  }

  @Test
  void steeringCountsFromItsTickOn() {
    Snake anna = snake(ANNA, 200, 200, RIGHT).steered(new Steering(3, 90), 0);

    PixelSnakes two = after(round(COINS, anna), 2);
    assertThat(annaIn(two).heading()).isZero();
    assertThat(annaIn(after(two, 1)).heading()).isEqualTo(0.21);
    assertThat(annaIn(two).margin()).isEqualTo(3);
  }

  @Test
  void aCoinMakesTheSnakeLongerAndANewOneCameSomewhereElse() {
    Spot coin = new Spot(230, 205);
    PixelSnakes round = round(List.of(coin), snake(ANNA, 200, 200, RIGHT));
    round = after(round, 40);

    assertThat(annaIn(round).length()).isGreaterThanOrEqualTo(4);
    assertThat(annaIn(round).trail()).hasSize(annaIn(round).length() * 6);
    assertThat(round.coins()).doesNotContain(coin).hasSize(6);
  }

  @Test
  void theNearerSnakeGetsTheCoin() {
    PixelSnakes round =
        round(
            List.of(new Spot(220, 210)),
            snake(ANNA, 206, 204, RIGHT),
            snake(CARLA, 228, 217, LEFT));

    PixelSnakes next = Tick.of(round).state();

    assertThat(annaIn(next).length()).isEqualTo(3);
    assertThat(next.snakeOf(CARLA).orElseThrow().length()).isEqualTo(4);
  }

  @Test
  void aSnakeCrashesIntoTheWall() {
    List<Crash> crashes = crashesIn(round(COINS, snake(ANNA, 800, 200, RIGHT)), 20);

    assertThat(crashes).hasSize(1);
    assertThat(crashes.getFirst().cause()).isEqualTo(Crash.Cause.WALL);
  }

  @Test
  void whoRunsIntoAnotherSnakeCrashesAndTheOtherGoesOn() {
    PixelSnakes round = round(COINS, snake(ANNA, 200, 160, DOWN), snake(CARLA, 200, 200, RIGHT));

    assertThat(crashesIn(round, 20))
        .extracting(Crash::player, Crash::cause)
        .containsExactly(tuple(ANNA, Crash.Cause.SNAKE));
  }

  @Test
  void bothCrashWhenTheirHeadsMeet() {
    PixelSnakes round = round(COINS, snake(ANNA, 200, 200, RIGHT), snake(CARLA, 260, 203, LEFT));

    assertThat(crashesIn(round, 20))
        .extracting(Crash::player, Crash::cause)
        .containsExactly(tuple(ANNA, Crash.Cause.HEAD), tuple(CARLA, Crash.Cause.HEAD));
  }

  @Test
  void teammatesDriveThroughEachOther() {
    PixelSnakes intoTheBody =
        round(COINS, snake(ANNA, 200, 160, DOWN), snake(BEN, 200, 200, RIGHT));
    PixelSnakes headToHead = round(COINS, snake(ANNA, 200, 200, RIGHT), snake(BEN, 260, 203, LEFT));

    assertThat(crashesIn(intoTheBody, 40)).isEmpty();
    assertThat(crashesIn(headToHead, 40)).isEmpty();
  }

  @Test
  void aSnakeMayCrossItself() {
    Snake anna = snake(ANNA, 300, 250, RIGHT).longer(12);
    PixelSnakes round = after(round(COINS, anna), 60);
    for (int tick = 0; tick < 60; tick++) {
      int angle = (tick * 12) % 360;
      round =
          Tick.of(round.with(annaIn(round).steered(new Steering(round.tick() + 1, angle), 0)))
              .state();
      assertThat(annaIn(round).inArena()).isTrue();
    }
  }

  @Test
  void aCrashedSnakeComesBackAfterTwoSecondsWithTheStartLengthFarFromTheOthers() {
    Snake anna = snake(ANNA, 832, 200, RIGHT).longer(5);
    PixelSnakes crashed = after(round(COINS, anna, snake(CARLA, 700, 280, LEFT)), 1);

    assertThat(annaIn(crashed).trail()).isEmpty();
    assertThat(annaIn(crashed).length()).isEqualTo(3);
    assertThat(annaIn(crashed).waiting()).isEqualTo(40);
    PixelSnakes waiting = after(crashed, 39);
    assertThat(annaIn(waiting).inArena()).isFalse();
    PixelSnakes back = after(waiting, 1);
    assertThat(annaIn(back).trail()).hasSize(18);
    assertThat(annaIn(back).head().distanceTo(back.snakeOf(CARLA).orElseThrow().head()))
        .isGreaterThan(200);
  }
}

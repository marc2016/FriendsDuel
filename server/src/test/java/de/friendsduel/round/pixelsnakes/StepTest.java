package de.friendsduel.round.pixelsnakes;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class StepTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");
  static final int WIDTH = 24;
  static final int HEIGHT = 14;
  private static final Instant AT = Instant.parse("2026-12-19T20:00:00Z");

  static int at(int column, int row) {
    return row * WIDTH + column;
  }

  /** A snake on the field heading {@code direction}, its cells head first. */
  static Snake snake(Nickname player, Direction direction, int... cells) {
    return new Snake(
        player, java.util.Arrays.stream(cells).boxed().toList(), direction, List.of(), 0, 0, 0);
  }

  static PixelSnakes field(List<Snake> snakes, List<Integer> coins) {
    return new PixelSnakes(
        new PixelSnakesSettings(120, 20, 5),
        Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)),
        7,
        Map.of("Anna", "pink", "Ben", "lime", "Carla", "cyan", "Dirk", "sky"),
        WIDTH,
        HEIGHT,
        snakes,
        coins,
        10,
        AT,
        Set.of(),
        new Playing(new TimeLimit(AT, AT.plusSeconds(120))));
  }

  private static Snake after(Step.Stepped stepped, Nickname player) {
    return stepped.state().snakeOf(player).orElseThrow();
  }

  @Test
  void aHeadMovesOneOnAndTheTailFollows() {
    Step.Stepped stepped =
        Step.of(
            field(List.of(snake(ANNA, Direction.RIGHT, at(5, 5), at(4, 5), at(3, 5))), List.of()));

    assertThat(after(stepped, ANNA).cells()).containsExactly(at(6, 5), at(5, 5), at(4, 5));
    assertThat(stepped.crashes()).isEmpty();
    assertThat(stepped.state().step()).isEqualTo(11);
  }

  @Test
  void theFirstPlannedTurnIsTakenAndTheSecondStays() {
    Snake planned =
        new Snake(
            ANNA,
            List.of(at(5, 5), at(4, 5), at(3, 5)),
            Direction.RIGHT,
            List.of(Direction.DOWN, Direction.LEFT),
            2,
            0,
            0);

    Snake moved = after(Step.of(field(List.of(planned), List.of())), ANNA);

    assertThat(moved.direction()).isEqualTo(Direction.DOWN);
    assertThat(moved.cells().getFirst()).isEqualTo(at(5, 6));
    assertThat(moved.planned()).containsExactly(Direction.LEFT);
    assertThat(moved.inputs()).isZero();
  }

  @Test
  void aSnakeOnACoinGrowsByOneAndTheCoinGoes() {
    Step.Stepped stepped =
        Step.of(
            field(
                List.of(snake(ANNA, Direction.RIGHT, at(5, 5), at(4, 5), at(3, 5))),
                List.of(at(6, 5))));

    assertThat(after(stepped, ANNA).cells())
        .containsExactly(at(6, 5), at(5, 5), at(4, 5), at(3, 5));
    assertThat(stepped.state().coins()).doesNotContain(at(6, 5)).hasSize(6);
  }

  @Test
  void theWallStopsASnake() {
    Step.Stepped stepped =
        Step.of(field(List.of(snake(ANNA, Direction.UP, at(5, 0), at(5, 1), at(5, 2))), List.of()));

    assertThat(stepped.crashes()).containsExactly(new Crash(ANNA, "wall", -1));
    Snake waiting = after(stepped, ANNA);
    assertThat(waiting.onField()).isFalse();
    assertThat(waiting.waiting()).isEqualTo(12);
    assertThat(waiting.length()).isEqualTo(3);
  }

  @Test
  void aSnakeRunningIntoItselfCrashes() {
    Snake curled = snake(ANNA, Direction.DOWN, at(5, 5), at(6, 5), at(6, 6), at(5, 6), at(4, 6));

    assertThat(Step.of(field(List.of(curled), List.of())).crashes())
        .containsExactly(new Crash(ANNA, "snake", at(5, 6)));
  }

  @Test
  void aHeadOnTheBodyOfAnotherCrashesOnlyTheOneWhoRunsIntoIt() {
    Step.Stepped stepped =
        Step.of(
            field(
                List.of(
                    snake(ANNA, Direction.DOWN, at(5, 4), at(5, 3), at(5, 2)),
                    snake(CARLA, Direction.RIGHT, at(6, 5), at(5, 5), at(4, 5))),
                List.of()));

    assertThat(stepped.crashes()).containsExactly(new Crash(ANNA, "snake", at(5, 5)));
    assertThat(after(stepped, CARLA).onField()).isTrue();
  }

  @Test
  void aTailThatMovesOnIsFreeButOneThatStaysForACoinIsNot() {
    Snake ben = snake(BEN, Direction.LEFT, at(8, 6), at(9, 6), at(10, 6));
    Snake anna = snake(ANNA, Direction.UP, at(10, 7), at(10, 8), at(10, 9));

    assertThat(Step.of(field(List.of(ben, anna), List.of())).crashes()).isEmpty();
    assertThat(Step.of(field(List.of(ben, anna), List.of(at(7, 6)))).crashes())
        .containsExactly(new Crash(ANNA, "snake", at(10, 6)));
  }

  @Test
  void twoHeadsOnOnePlaceBothCrashWhateverTheOrder() {
    Snake anna = snake(ANNA, Direction.RIGHT, at(4, 5), at(3, 5), at(2, 5));
    Snake carla = snake(CARLA, Direction.LEFT, at(6, 5), at(7, 5), at(8, 5));

    assertThat(Step.of(field(List.of(anna, carla), List.of())).crashes())
        .containsExactlyInAnyOrder(
            new Crash(ANNA, "head", at(5, 5)), new Crash(CARLA, "head", at(5, 5)));
    assertThat(Step.of(field(List.of(carla, anna), List.of())).crashes()).hasSize(2);
  }

  @Test
  void headsThatSwapPlacesBothCrash() {
    Snake anna = snake(ANNA, Direction.RIGHT, at(5, 5), at(4, 5), at(3, 5));
    Snake carla = snake(CARLA, Direction.LEFT, at(6, 5), at(7, 5), at(8, 5));

    assertThat(Step.of(field(List.of(anna, carla), List.of())).crashes())
        .extracting(Crash::cause)
        .containsExactly("head", "head");
  }

  @Test
  void aCoinUnderACrashedHeadStaysAndPlannedTurnsAreGone() {
    Snake anna =
        new Snake(
            ANNA,
            List.of(at(4, 5), at(4, 6), at(4, 7)),
            Direction.UP,
            List.of(Direction.RIGHT, Direction.DOWN),
            0,
            0,
            0);
    Snake carla = snake(CARLA, Direction.LEFT, at(6, 5), at(7, 5), at(8, 5));

    Step.Stepped stepped = Step.of(field(List.of(anna, carla), List.of(at(5, 5))));

    assertThat(stepped.crashes()).hasSize(2);
    assertThat(stepped.state().coins()).contains(at(5, 5));
    assertThat(after(stepped, ANNA).planned()).isEmpty();
  }

  @Test
  void aCrashedSnakeAppearsAfterTwelveStepsAtItsOwnStartPlace() {
    PixelSnakes state =
        Step.of(field(List.of(snake(ANNA, Direction.UP, at(5, 0), at(5, 1), at(5, 2))), List.of()))
            .state();
    for (int step = 1; step < 12; step++) {
      state = Step.of(state).state();
      assertThat(state.snakeOf(ANNA).orElseThrow().onField()).as("step %d", step).isFalse();
    }
    state = Step.of(state).state();

    Snake back = state.snakeOf(ANNA).orElseThrow();
    assertThat(back.onField()).isTrue();
    assertThat(back.cells()).isEqualTo(StartPlaces.of(WIDTH, HEIGHT).getFirst().cells(WIDTH));
    assertThat(back.direction()).isEqualTo(Direction.RIGHT);
  }

  @Test
  void aSnakeWhoseStartPlaceIsTakenAppearsAtTheFirstFreeOne() {
    Snake waiting = new Snake(ANNA, List.of(), Direction.UP, List.of(), 0, 0, 1);
    // After its step Carla lies on a place ahead of Anna's own start place.
    Snake blocking = snake(CARLA, Direction.DOWN, at(5, 3), at(5, 2), at(5, 1), at(5, 0));

    PixelSnakes state = Step.of(field(List.of(waiting, blocking), List.of())).state();

    assertThat(state.snakeOf(ANNA).orElseThrow().cells())
        .isEqualTo(StartPlaces.of(WIDTH, HEIGHT).get(1).cells(WIDTH));
  }

  @Test
  void coinsFillUpToOnePerPlayerPlusTwoTheSameWayForTheSameSeedAndStep() {
    List<Integer> once = Coins.filledUp(List.of(), Set.of(0, 1, 2), 6, WIDTH * HEIGHT, 7, 3);

    assertThat(once).hasSize(6).doesNotContain(0, 1, 2).doesNotHaveDuplicates();
    assertThat(Coins.filledUp(List.of(), Set.of(0, 1, 2), 6, WIDTH * HEIGHT, 7, 3)).isEqualTo(once);
    assertThat(Coins.filledUp(List.of(5), Set.of(), 1, WIDTH * HEIGHT, 7, 3)).containsExactly(5);
  }
}

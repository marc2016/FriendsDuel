package de.friendsduel.round.pixelsnakes;

import static de.friendsduel.round.pixelsnakes.StepTest.ANNA;
import static de.friendsduel.round.pixelsnakes.StepTest.BEN;
import static de.friendsduel.round.pixelsnakes.StepTest.CARLA;
import static de.friendsduel.round.pixelsnakes.StepTest.DIRK;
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
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakeCrashed;
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakesWhistled;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class PixelSnakesRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-19T20:00:00Z");
  private static final Instant PLAY_FROM = ROUND_START.plusSeconds(3);
  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), ROUND_START, 99);
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);

  private final PixelSnakesRoundType snakes = new PixelSnakesRoundType();

  private PixelSnakes started() {
    return snakes.start(snakes.defaultSettings(), START);
  }

  private PixelSnakes playing() {
    return snakes.handle(started(), new TimeUp(PLAY_FROM)).state();
  }

  private PixelSnakes steer(PixelSnakes round, Nickname player, String direction) {
    return snakes
        .handle(
            round,
            new PlayerActed(
                player, RoundAction.SUGGEST, new RoundInput(direction, null), PLAY_FROM))
        .state();
  }

  private RoundStep<PixelSnakes> step(PixelSnakes round) {
    return snakes.handle(round, new WakeUp(snakes.wakeUpAt(round).orElseThrow()));
  }

  @Test
  void isOfferedForTwoMinutesTwentyPointsAndFiveBonus() {
    assertThat(snakes.id()).isEqualTo("pixelSnakes");
    assertThat(snakes.name()).isEqualTo("Pixel-Schlangen");
    assertThat(snakes.offered()).isTrue();
    assertThat(snakes.defaultSettings()).isEqualTo(new PixelSnakesSettings(120, 20, 5));
  }

  @Test
  void rejectsSettingsOutsideTheLimits() {
    assertThatThrownBy(() -> new PixelSnakesSettings(59, 20, 5))
        .hasMessage("Die Spieldauer muss zwischen 60 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new PixelSnakesSettings(181, 20, 5))
        .hasMessage("Die Spieldauer muss zwischen 60 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new PixelSnakesSettings(120, 0, 5))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new PixelSnakesSettings(120, 20, 51))
        .hasMessage("Der Bonus muss zwischen 0 und 50 liegen.");
  }

  @Test
  void startsWithACountdownSnakesAtTheStartPlacesOwnColoursAndCoins() {
    PixelSnakes round = started();
    PixelSnakesView view = snakes.viewFor(round, AS_ANNA);

    assertThat(view.phase()).isEqualTo("countdown");
    assertThat(view.width()).isEqualTo(24);
    assertThat(view.height()).isEqualTo(14);
    assertThat(snakes.timeLimit(round)).contains(new TimeLimit(ROUND_START, PLAY_FROM));
    assertThat(snakes.wakeUpAt(round)).isEmpty();
    assertThat(view.snakes())
        .extracting(PixelSnakesView.SnakeView::nickname)
        .containsExactly("Anna", "Carla", "Ben", "Dirk");
    assertThat(view.snakes().getFirst().cells())
        .isEqualTo(StartPlaces.of(24, 14).getFirst().cells(24));
    assertThat(
            new HashSet<>(view.snakes().stream().map(PixelSnakesView.SnakeView::colour).toList()))
        .hasSize(4)
        .doesNotContain("yellow")
        .isSubsetOf(PixelSnakesRules.COLOURS.subList(0, PixelSnakesRules.DISTINCT_COLOURS));
    assertThat(view.coins()).hasSize(6);
    assertThat(snakes.start(snakes.defaultSettings(), START)).isEqualTo(round);
  }

  @Test
  void afterTheCountdownSixStepsASecondWithoutAddingUp() {
    PixelSnakes round = playing();

    assertThat(snakes.viewFor(round, AS_ANNA).phase()).isEqualTo("playing");
    assertThat(snakes.timeLimit(round))
        .contains(new TimeLimit(PLAY_FROM, PLAY_FROM.plusSeconds(120)));
    assertThat(snakes.wakeUpAt(round)).contains(PLAY_FROM.plusMillis(167));
    for (int step = 1; step < 6; step++) {
      round = step(round).state();
    }
    assertThat(snakes.wakeUpAt(round)).contains(PLAY_FROM.plusSeconds(1));
    for (int step = 6; step < 720; step++) {
      round = step(round).state();
    }
    assertThat(snakes.wakeUpAt(round)).contains(PLAY_FROM.plusSeconds(120));
    round = step(round).state();
    assertThat(round.step()).isEqualTo(720);
    assertThat(snakes.wakeUpAt(round)).isEmpty();
  }

  @Test
  void aTurnInTheCountdownCountsInTheFirstStep() {
    PixelSnakes round = steer(started(), ANNA, "down");

    assertThat(snakes.viewFor(round, AS_ANNA).planned()).containsExactly(Direction.DOWN);
    assertThat(snakes.viewFor(round, AS_CARLA).planned()).isEmpty();
    PixelSnakes stepped = step(snakes.handle(round, new TimeUp(PLAY_FROM)).state()).state();
    assertThat(stepped.snakeOf(ANNA).orElseThrow().direction()).isEqualTo(Direction.DOWN);
  }

  @Test
  void upToTwoTurnsArePlannedAndTurnsWithoutEffectChangeNothing() {
    PixelSnakes round = playing();
    // Anna heads right.
    PixelSnakes same = steer(round, ANNA, "right");
    PixelSnakes back = steer(round, ANNA, "left");
    assertThat(same.snakeOf(ANNA).orElseThrow().planned()).isEmpty();
    assertThat(back.snakeOf(ANNA).orElseThrow().planned()).isEmpty();

    PixelSnakes two = steer(steer(round, ANNA, "down"), ANNA, "left");
    assertThat(two.snakeOf(ANNA).orElseThrow().planned())
        .containsExactly(Direction.DOWN, Direction.LEFT);
    PixelSnakes third = steer(two, ANNA, "up");
    assertThat(third.snakeOf(ANNA).orElseThrow().planned())
        .containsExactly(Direction.DOWN, Direction.LEFT);
  }

  @Test
  void atMostThreeInputsBetweenTwoStepsCount() {
    PixelSnakes round = playing();
    round = steer(round, ANNA, "right");
    round = steer(round, ANNA, "right");
    round = steer(round, ANNA, "right");
    round = steer(round, ANNA, "down");

    assertThat(round.snakeOf(ANNA).orElseThrow().planned()).isEmpty();
    PixelSnakes next = steer(step(round).state(), ANNA, "down");
    assertThat(next.snakeOf(ANNA).orElseThrow().planned()).containsExactly(Direction.DOWN);
  }

  @Test
  void anUnknownDirectionIsRejectedAndOnlyPlayersOfTheRoundMaySteer() {
    PixelSnakes round = playing();

    assertThatThrownBy(() ->
            snakes.checkInput(round, ANNA, RoundAction.SUGGEST, new RoundInput("diagonal", null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Richtung gibt es nicht.");
    assertThat(snakes.allows(round, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(snakes.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(snakes.allows(round, new Nickname("Fritz"), RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aCrashIsAnEffectForEveryone() {
    PixelSnakes round = playing();
    // Anna heads up into the wall from her place in the top left.
    round = steer(round, ANNA, "up");
    step(round);
    RoundStep<PixelSnakes> crashed = step(step(round).state());

    assertThat(crashed.effects())
        .containsExactly(new ForEveryone(new SnakeCrashed("Anna", "wall", -1)));
    assertThat(snakes.viewFor(crashed.state(), AS_CARLA).snakes().getFirst().waiting())
        .isEqualTo(12);
  }

  @Test
  void theFinalWhistleShowsTheResultEightSecondsThenThePointsCount() {
    PixelSnakes round = playing();
    RoundStep<PixelSnakes> whistle = snakes.handle(round, new TimeUp(PLAY_FROM.plusSeconds(120)));

    assertThat(whistle.effects()).hasSize(1);
    assertThat(((ForEveryone) whistle.effects().getFirst()).content())
        .isInstanceOf(SnakesWhistled.class);
    assertThat(snakes.viewFor(whistle.state(), AS_ANNA).result().winners())
        .containsExactly(Team.RED, Team.BLUE);
    assertThat(snakes.wakeUpAt(whistle.state())).isEmpty();
    assertThat(snakes.allows(whistle.state(), ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(snakes.pointsOnceOver(whistle.state())).isEmpty();
    PixelSnakes over =
        snakes.handle(whistle.state(), new TimeUp(PLAY_FROM.plusSeconds(128))).state();
    assertThat(snakes.pointsOnceOver(over)).contains(Map.of(Team.RED, 25, Team.BLUE, 25));
  }

  @Test
  void aRemovedPlayerLeavesTheFieldAndOneCoinLess() {
    PixelSnakes round = playing();
    PixelSnakes without = snakes.handle(round, new PlayerLeft(DIRK, PLAY_FROM)).state();

    assertThat(snakes.viewFor(without, AS_ANNA).snakes())
        .extracting(PixelSnakesView.SnakeView::nickname)
        .containsExactly("Anna", "Carla", "Ben");
    assertThat(without.coins()).hasSize(6);
    assertThat(without.coinsWanted()).isEqualTo(5);
    assertThat(snakes.allows(without, DIRK, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void survivesSavingAndReading() throws Exception {
    PixelSnakes round = steer(playing(), ANNA, "down");
    for (int step = 0; step < 30; step++) {
      round = step(round).state();
    }

    PixelSnakes read = JSON.readValue(JSON.writeValueAsString(round), snakes.stateType());

    assertThat(read).isEqualTo(round);
    assertThat(step(read).state()).isEqualTo(step(round).state());
  }
}

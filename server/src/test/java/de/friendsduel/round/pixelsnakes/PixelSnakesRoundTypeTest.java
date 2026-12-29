package de.friendsduel.round.pixelsnakes;

import static de.friendsduel.round.pixelsnakes.TickTest.ANNA;
import static de.friendsduel.round.pixelsnakes.TickTest.BEN;
import static de.friendsduel.round.pixelsnakes.TickTest.CARLA;
import static de.friendsduel.round.pixelsnakes.TickTest.DIRK;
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
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakesMoved;
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakesWhistled;
import de.friendsduel.round.pixelsnakes.Snake.StartPlace;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class PixelSnakesRoundTypeTest {

  private static final Nickname FRITZ = new Nickname("Fritz");
  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-19T20:00:00Z");
  private static final Instant PLAY_FROM = ROUND_START.plusSeconds(3);
  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), ROUND_START, 99);
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);

  private final PixelSnakesRoundType snakes = new PixelSnakesRoundType();

  private PixelSnakes started() {
    return snakes.start(snakes.defaultSettings(), START);
  }

  private PixelSnakes playing() {
    return snakes.handle(started(), new TimeUp(PLAY_FROM)).state();
  }

  private PixelSnakes steer(PixelSnakes round, Nickname player, int tick, int angle) {
    return snakes
        .handle(
            round,
            new PlayerActed(
                player,
                RoundAction.SUGGEST,
                new RoundInput("steer " + tick + " " + angle, null),
                PLAY_FROM))
        .state();
  }

  private RoundStep<PixelSnakes> tick(PixelSnakes round) {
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
    assertThat(view.width()).isEqualTo(840);
    assertThat(view.height()).isEqualTo(560);
    assertThat(view.me()).isEqualTo("Anna");
    assertThat(snakes.timeLimit(round)).contains(new TimeLimit(ROUND_START, PLAY_FROM));
    assertThat(snakes.wakeUpAt(round)).isEmpty();
    assertThat(view.snakes())
        .extracting(PixelSnakesView.SnakeView::nickname)
        .containsExactly("Anna", "Carla", "Ben", "Dirk");
    assertThat(view.snakes()).allSatisfy(snake -> assertThat(snake.trail()).hasSize(2 * 18));
    assertThat(
            new HashSet<>(view.snakes().stream().map(PixelSnakesView.SnakeView::colour).toList()))
        .hasSize(4)
        .doesNotContain("yellow")
        .isSubsetOf(PixelSnakesRules.COLOURS.subList(0, PixelSnakesRules.DISTINCT_COLOURS));
    assertThat(view.picture().coins()).hasSize(12);
    assertThat(snakes.start(snakes.defaultSettings(), START)).isEqualTo(round);
  }

  @Test
  void moreSnakesGetALargerArena() {
    assertThat(Arena.of(4)).isEqualTo(new Arena(840, 560));
    assertThat(Arena.of(5)).isEqualTo(new Arena(1020, 680));
    assertThat(Arena.of(12)).isEqualTo(new Arena(1200, 800));
  }

  @Test
  void afterTheCountdownTheSnakesMoveTwentyTimesASecondUntilTheEnd() {
    PixelSnakes round = playing();

    assertThat(snakes.viewFor(round, AS_ANNA).phase()).isEqualTo("playing");
    assertThat(snakes.timeLimit(round))
        .contains(new TimeLimit(PLAY_FROM, PLAY_FROM.plusSeconds(120)));
    assertThat(snakes.wakeUpAt(round)).contains(PLAY_FROM.plusMillis(50));
    int ticks = 0;
    while (snakes.wakeUpAt(round).isPresent()) {
      round = tick(round).state();
      ticks++;
    }
    assertThat(ticks).isEqualTo(120 * 20 - 1);
  }

  @Test
  void aTickOnlyTellsWhereTheHeadsAreAndTheCoinsWhenTheyChanged() {
    RoundStep<PixelSnakes> ticked = tick(playing());

    assertThat(ticked.light()).isTrue();
    assertThat(ticked.effects()).hasSize(1);
    SnakesPicture picture = pictureOf(ticked);
    assertThat(picture.tick()).isEqualTo(1);
    assertThat(picture.time()).isEqualTo(PLAY_FROM.plusMillis(50).toEpochMilli());
    assertThat(picture.snakes()).hasSize(4);
    assertThat(picture.coins()).isNull();

    PixelSnakes one = playing();
    Snake anna = one.snakeOf(ANNA).orElseThrow();
    Spot ahead = anna.head().towards(anna.heading(), 5);
    RoundStep<PixelSnakes> eaten = tick(one.after(0, one.snakes(), List.of(ahead)));
    assertThat(pictureOf(eaten).coins()).hasSize(12);
    assertThat(pictureOf(eaten).snakes().getFirst().length()).isEqualTo(4);
  }

  private static SnakesPicture pictureOf(RoundStep<PixelSnakes> step) {
    return ((SnakesMoved) ((ForEveryone) step.effects().getFirst()).content()).picture();
  }

  @Test
  void steeringCountsWhilePlayingOnly() {
    PixelSnakes early = steer(started(), ANNA, 1, 200);
    assertThat(early).isEqualTo(started());

    PixelSnakes round = tick(steer(playing(), ANNA, 1, 200)).state();
    assertThat(round.snakeOf(ANNA).orElseThrow().wanted()).isEqualTo(200);
  }

  @Test
  void anUnknownDirectionIsRejectedAndOnlyPlayersOfTheRoundMaySteer() {
    PixelSnakes round = playing();

    for (String text : List.of("up", "steer 1", "steer 1 x", "steer 1 2 3")) {
      assertThatThrownBy(
              () -> snakes.checkInput(round, ANNA, RoundAction.SUGGEST, new RoundInput(text, null)))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Diese Richtung gibt es nicht.");
    }
    assertThat(Steering.of("steer -4 -90")).isEqualTo(new Steering(0, 270));
    assertThat(snakes.allows(round, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(snakes.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(snakes.allows(round, new Nickname("Fritz"), RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aCrashIsAnEffectForEveryone() {
    PixelSnakes round = playing();
    Snake atTheWall = Snake.at(new StartPlace(new Spot(833, 200), 0), ANNA);

    RoundStep<PixelSnakes> crashed = tick(round.with(atTheWall));

    assertThat(crashed.effects().getLast())
        .isEqualTo(new ForEveryone(new SnakeCrashed("Anna", "wall")));
    assertThat(pictureOf(crashed).snakes().getFirst().waiting()).isEqualTo(40);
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
    assertThat(snakes.pointsOnceOver(whistle.state())).isEmpty();
    PixelSnakes over =
        snakes.handle(whistle.state(), new TimeUp(PLAY_FROM.plusSeconds(128))).state();
    assertThat(snakes.pointsOnceOver(over)).contains(Map.of(Team.RED, 25, Team.BLUE, 25));
  }

  @Test
  void aRemovedPlayerLeavesTheArena() {
    PixelSnakes round = playing();
    PixelSnakes without = snakes.handle(round, new PlayerLeft(DIRK, PLAY_FROM)).state();

    assertThat(snakes.viewFor(without, AS_ANNA).snakes())
        .extracting(PixelSnakesView.SnakeView::nickname)
        .containsExactly("Anna", "Carla", "Ben");
    assertThat(without.coins()).hasSize(12);
    assertThat(without.coinsWanted()).isEqualTo(10);
    assertThat(snakes.allows(without, DIRK, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aLatePlayerGetsASnakeWithAnOwnColourAndMaySteer() {
    PixelSnakes round = playing();
    for (int tick = 0; tick < 30; tick++) {
      round = tick(round).state();
    }

    PixelSnakes joined = snakes.withLatePlayer(round, FRITZ, Team.RED).orElseThrow();

    PixelSnakesView view = snakes.viewFor(joined, new Viewer.Player(FRITZ, Team.RED));
    assertThat(view.me()).isEqualTo("Fritz");
    assertThat(view.snakes().getLast().team()).isEqualTo(Team.RED);
    assertThat(view.snakes().getLast().trail()).hasSize(2 * 18);
    assertThat(view.snakes()).extracting(PixelSnakesView.SnakeView::colour).doesNotHaveDuplicates();
    assertThat(snakes.allows(joined, FRITZ, RoundAction.SUGGEST)).isTrue();
    PixelSnakes steered = tick(steer(joined, FRITZ, joined.tick() + 1, 77)).state();
    assertThat(steered.snakeOf(FRITZ).orElseThrow().wanted()).isEqualTo(77);
    assertThat(steered.coins()).hasSize(14);
  }

  @Test
  void aPlayerMayComeBackInTheCountdownAndAlsoAfterBeingRemovedInTheOtherTeam() {
    assertThat(snakes.withLatePlayer(started(), FRITZ, Team.BLUE)).isPresent();
    PixelSnakes without = snakes.handle(playing(), new PlayerLeft(DIRK, PLAY_FROM)).state();

    PixelSnakes joined = snakes.withLatePlayer(without, DIRK, Team.RED).orElseThrow();

    assertThat(joined.players()).containsEntry(DIRK, Team.RED).hasSize(4);
    assertThat(joined.areTeammates(DIRK, CARLA)).isFalse();
  }

  @Test
  void nobodyGetsInAfterTheFinalWhistle() {
    PixelSnakes whistled = snakes.handle(playing(), new TimeUp(PLAY_FROM.plusSeconds(120))).state();

    assertThat(snakes.withLatePlayer(whistled, FRITZ, Team.RED)).isEmpty();
  }

  @Test
  void survivesSavingAndReading() throws Exception {
    PixelSnakes round = steer(playing(), ANNA, 5, 77);
    for (int tick = 0; tick < 30; tick++) {
      round = tick(round).state();
    }
    round = steer(round, ANNA, 35, 10);

    PixelSnakes read = JSON.readValue(JSON.writeValueAsString(round), snakes.stateType());

    assertThat(read).isEqualTo(round);
    assertThat(tick(read).state()).isEqualTo(tick(round).state());
  }
}

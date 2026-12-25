package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakeCrashed;
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakesWhistled;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Countdown;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.FinalWhistle;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Over;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import de.friendsduel.round.pixelsnakes.StartPlaces.StartPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Everyone steers a pixel snake on one shared field at the same time, six steps a second. Coins
 * make a snake longer, a crash puts it back to the start length for 2 seconds. At the final whistle
 * the team with the longer snakes on average wins.
 */
@Component
class PixelSnakesRoundType implements RoundType<PixelSnakesSettings, PixelSnakes> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Alle steuern gleichzeitig eine Pixel-Schlange auf einem Feld. Münzen machen länger, ein"
              + " Zusammenstoß lässt schrumpfen. Nach zwei Minuten gewinnt das Team mit den"
              + " längeren Schlangen.",
          List.of(
              "Steuere deine Schlange mit dem Joystick auf dem Handy.",
              "Sammle Münzen, dann wirst du länger.",
              "Stößt du an, schrumpfst du. Die längeren Schlangen gewinnen."),
          Lineup.EVERYONE,
          3);

  @Override
  public String id() {
    return "pixelSnakes";
  }

  @Override
  public GameLevel level() {
    return GameLevel.INTERMEDIATE;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public String name() {
    return "Pixel-Schlangen";
  }

  @Override
  public PixelSnakesSettings defaultSettings() {
    return new PixelSnakesSettings(120, 20, 5);
  }

  @Override
  public Class<PixelSnakesSettings> settingsType() {
    return PixelSnakesSettings.class;
  }

  @Override
  public Class<PixelSnakes> stateType() {
    return PixelSnakes.class;
  }

  @Override
  public PixelSnakes start(PixelSnakesSettings settings, RoundStart start) {
    List<Nickname> order = StartPlaces.order(start.teams());
    int[] size = PixelSnakesRules.fieldFor(order.size());
    int width = size[0];
    int height = size[1];
    List<StartPlace> places = StartPlaces.of(width, height);
    List<Snake> snakes = new ArrayList<>();
    Set<Integer> taken = new HashSet<>();
    for (int index = 0; index < order.size(); index++) {
      StartPlace place = places.get(index % places.size());
      List<Integer> cells = place.cells(width);
      taken.addAll(cells);
      snakes.add(new Snake(order.get(index), cells, place.direction(), List.of(), 0, index, 0));
    }
    Random random = new Random(start.seed());
    List<String> distinct =
        new ArrayList<>(PixelSnakesRules.COLOURS.subList(0, PixelSnakesRules.DISTINCT_COLOURS));
    List<String> rest =
        new ArrayList<>(
            PixelSnakesRules.COLOURS.subList(
                PixelSnakesRules.DISTINCT_COLOURS, PixelSnakesRules.COLOURS.size()));
    Collections.shuffle(distinct, random);
    Collections.shuffle(rest, random);
    List<String> colours = new ArrayList<>(distinct);
    colours.addAll(rest);
    Map<String, String> colourOf = new LinkedHashMap<>();
    for (int index = 0; index < order.size(); index++) {
      colourOf.put(order.get(index).value(), colours.get(index % colours.size()));
    }
    Instant playFrom = start.at().plus(PixelSnakesRules.COUNTDOWN);
    return new PixelSnakes(
        settings,
        start.teams(),
        start.seed(),
        Map.copyOf(colourOf),
        width,
        height,
        List.copyOf(snakes),
        Coins.filledUp(
            List.of(),
            taken,
            order.size() + PixelSnakesRules.EXTRA_COINS,
            width * height,
            start.seed(),
            0),
        0,
        null,
        Set.of(),
        new Countdown(new TimeLimit(start.at(), playFrom)));
  }

  @Override
  public RoundStep<PixelSnakes> handle(PixelSnakes state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when state.phase() instanceof Countdown || state.phase() instanceof Playing ->
          RoundStep.withoutEffects(steered(state, acted));
      case WakeUp wakeUp when state.phase() instanceof Playing -> stepped(state);
      case TimeUp timeUp when state.phase() instanceof Countdown ->
          RoundStep.withoutEffects(
              state.playingFrom(
                  timeUp.at(),
                  new Playing(
                      new TimeLimit(
                          timeUp.at(), timeUp.at().plusSeconds(state.settings().seconds())))));
      case TimeUp timeUp when state.phase() instanceof Playing -> whistled(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof FinalWhistle whistle ->
          RoundStep.withoutEffects(state.in(new Over(whistle.result())));
      case PlayerLeft left when !(state.phase() instanceof Over) ->
          RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static PixelSnakes steered(PixelSnakes state, PlayerActed acted) {
    Direction to = Direction.of(acted.input().text());
    return state.withSnakes(
        state.snakes().stream()
            .map(snake -> snake.player().equals(acted.player()) ? snake.steered(to) : snake)
            .toList());
  }

  private static RoundStep<PixelSnakes> stepped(PixelSnakes state) {
    Step.Stepped stepped = Step.of(state);
    List<RoundEffect> effects =
        stepped.crashes().stream()
            .map(crash ->
                (RoundEffect)
                    new ForEveryone(
                        new SnakeCrashed(crash.player().value(), crash.cause(), crash.place())))
            .toList();
    return new RoundStep<>(stepped.state(), effects);
  }

  private static RoundStep<PixelSnakes> whistled(PixelSnakes state, Instant at) {
    HeatResult result = Scoring.score(state.snakes(), state.players(), state.settings());
    FinalWhistle whistle =
        new FinalWhistle(new TimeLimit(at, at.plus(PixelSnakesRules.FINAL_WHISTLE)), result);
    return new RoundStep<>(
        state.in(whistle),
        List.of(
            new ForEveryone(
                new SnakesWhistled(result.winners(), result.averages(), result.longest()))));
  }

  /**
   * Every player of the round may steer during the countdown and the playing time, also while the
   * own snake waits, so that nobody sees a refusal right after a crash; such a turn stays without
   * effect.
   */
  @Override
  public boolean allows(PixelSnakes state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && (state.phase() instanceof Countdown || state.phase() instanceof Playing)
        && state.players().containsKey(player);
  }

  @Override
  public void checkInput(PixelSnakes state, Nickname player, RoundAction action, RoundInput input) {
    Direction.of(input.text());
  }

  @Override
  public PixelSnakesView viewFor(PixelSnakes state, Viewer viewer) {
    return PixelSnakesView.of(state, viewer);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(PixelSnakes state, Nickname bot, BotLevel level) {
    return PixelSnakesBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<TimeLimit> timeLimit(PixelSnakes state) {
    return switch (state.phase()) {
      case Countdown countdown -> Optional.of(countdown.timeLimit());
      case Playing playing -> Optional.of(playing.timeLimit());
      case FinalWhistle whistle -> Optional.of(whistle.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(PixelSnakes state) {
    if (!(state.phase() instanceof Playing playing)) {
      return Optional.empty();
    }
    return state.nextStep().filter(next -> !next.isAfter(playing.timeLimit().end()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PixelSnakes state) {
    return state.phase() instanceof Over over
        ? Optional.of(over.result().points())
        : Optional.empty();
  }
}

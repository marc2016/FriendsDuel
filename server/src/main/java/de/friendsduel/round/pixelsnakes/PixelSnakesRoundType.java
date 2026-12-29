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
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakesMoved;
import de.friendsduel.round.pixelsnakes.PixelSnakesEffect.SnakesWhistled;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Countdown;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.FinalWhistle;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Over;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import de.friendsduel.round.pixelsnakes.Snake.StartPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;
import org.springframework.stereotype.Component;

/**
 * Everyone steers a pixel snake through one shared arena at the same time, in any direction. Coins
 * make a snake longer, a crash puts it back to the start length for 2 seconds. At the final whistle
 * the team with the longer snakes on average wins.
 */
@Component
class PixelSnakesRoundType implements RoundType<PixelSnakesSettings, PixelSnakes> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Alle steuern gleichzeitig eine Pixel-Schlange durch eine große Arena. Münzen machen"
              + " länger, ein Zusammenstoß lässt schrumpfen. Nach zwei Minuten gewinnt das Team"
              + " mit den längeren Schlangen.",
          List.of(
              "Steuere deine Schlange mit dem Joystick auf dem Handy.",
              "Sammle Münzen, dann wirst du länger. Pfeile zeigen dir die anderen.",
              "Durch dein Team fährst du durch. Gegner und Wand lassen dich schrumpfen."),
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
    Arena arena = Arena.of(order.size());
    List<StartPlace> places = StartPlaces.of(arena, order.size());
    List<Snake> snakes =
        IntStream.range(0, order.size())
            .mapToObj(index -> Snake.at(places.get(index), order.get(index)))
            .toList();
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
    PixelSnakes round =
        new PixelSnakes(
            settings,
            start.teams(),
            start.seed(),
            Map.copyOf(colourOf),
            arena,
            snakes,
            List.of(),
            0,
            Set.of(),
            new Countdown(new TimeLimit(start.at(), playFrom)));
    return round.after(
        0, snakes, Coins.filledUp(List.of(), snakes, round.coinsWanted(), arena, start.seed(), 0));
  }

  @Override
  public RoundStep<PixelSnakes> handle(PixelSnakes state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> steered(state, acted);
      case WakeUp wakeUp when state.phase() instanceof Playing -> ticked(state);
      case TimeUp timeUp when state.phase() instanceof Countdown ->
          RoundStep.withoutEffects(
              state.in(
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

  private static RoundStep<PixelSnakes> steered(PixelSnakes state, PlayerActed acted) {
    Steering steering = Steering.of(acted.input().text());
    return RoundStep.light(
        state.phase() instanceof Playing
            ? state
                .snakeOf(acted.player())
                .map(snake -> state.with(snake.steered(steering, state.tick())))
                .orElse(state)
            : state,
        List.of());
  }

  private static RoundStep<PixelSnakes> ticked(PixelSnakes state) {
    Tick.Ticked ticked = Tick.of(state);
    PixelSnakes after = ticked.state();
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(
        new ForEveryone(
            new SnakesMoved(SnakesPicture.of(after, !after.coins().equals(state.coins())))));
    for (Crash crash : ticked.crashes()) {
      effects.add(
          new ForEveryone(
              new SnakeCrashed(
                  crash.player().value(), crash.cause().name().toLowerCase(Locale.ROOT))));
    }
    return RoundStep.light(after, effects);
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

  /** A round lasts minutes, so nobody has to sit it out because of a phone that was locked. */
  @Override
  public Optional<PixelSnakes> withLatePlayer(PixelSnakes state, Nickname player, Team team) {
    return state.phase() instanceof Countdown || state.phase() instanceof Playing
        ? Optional.of(state.withPlayer(player, team))
        : Optional.empty();
  }

  /**
   * Every player of the round may always steer, because steering can still be on its way when the
   * own snake crashes or the round ends; it stays without effect then.
   */
  @Override
  public boolean allows(PixelSnakes state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(state.phase() instanceof Over)
        && state.snakeOf(player).isPresent();
  }

  @Override
  public void checkInput(PixelSnakes state, Nickname player, RoundAction action, RoundInput input) {
    Steering.of(input.text());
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
    return state.phase() instanceof Playing(TimeLimit limit)
        ? Optional.of(PixelSnakesRules.tickAfter(limit.start(), state.tick() + 1))
            .filter(next -> next.isBefore(limit.end()))
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PixelSnakes state) {
    return state.phase() instanceof Over over
        ? Optional.of(over.result().points())
        : Optional.empty();
  }
}

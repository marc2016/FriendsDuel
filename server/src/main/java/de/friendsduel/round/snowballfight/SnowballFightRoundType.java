package de.friendsduel.round.snowballfight;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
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
import de.friendsduel.round.snowballfight.SnowballFightEffect.SnowballThrown;
import de.friendsduel.round.snowballfight.SnowballFightEffect.ThrowerChanged;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Over;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Playing;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Ready;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Result;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * The teams face each other in the snow and throw snowballs at the same time. The devices work out
 * the flights themselves; the server decides what a ball hits.
 */
@Component
class SnowballFightRoundType implements RoundType<SnowballFightSettings, SnowballFight> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Zwei Teams stehen sich im Schnee gegenüber und bewerfen sich mit Schneebällen. Große"
              + " Bälle wirken stärker, zerfallen aber leichter im Flug.",
          List.of(
              "Zieh zum Zielen zurück und lass los. Solange dein Ball fliegt, stehst du still.",
              "Halte „Formen“ gedrückt: Du duckst dich, und ein neuer Ball wächst.",
              "Wer getroffen wird, friert kurz ein. Große Bälle bringen mehr Punkte."),
          Lineup.TEAM_VS_TEAM,
          2);

  @Override
  public String id() {
    return "snowballFight";
  }

  @Override
  public GameLevel level() {
    return GameLevel.BEGINNER;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public String name() {
    return "Schneeballschlacht";
  }

  @Override
  public SnowballFightSettings defaultSettings() {
    return new SnowballFightSettings(90, 10, true);
  }

  @Override
  public Class<SnowballFightSettings> settingsType() {
    return SnowballFightSettings.class;
  }

  @Override
  public Class<SnowballFight> stateType() {
    return SnowballFight.class;
  }

  @Override
  public SnowballFight start(SnowballFightSettings settings, RoundStart start) {
    return SnowballFight.of(
        settings, start, new Ready(limitFrom(start.at(), SnowballFightRules.READY)));
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  @Override
  public RoundStep<SnowballFight> handle(SnowballFight state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted ->
          state.phase() instanceof Playing(TimeLimit limit)
              ? acted(state, acted, limit)
              : RoundStep.light(state, List.of());
      case WakeUp wakeUp -> {
        if (!(state.phase() instanceof Playing)) {
          yield RoundStep.withoutEffects(state);
        }
        Flight.Moved moved = Flight.nextTick(state);
        yield RoundStep.light(moved.round(), moved.effects());
      }
      case TimeUp timeUp ->
          RoundStep.withoutEffects(
              switch (state.phase()) {
                case Ready ready ->
                    state.in(
                        new Playing(
                            limitFrom(
                                timeUp.at(), Duration.ofSeconds(state.settings().seconds()))));
                case Playing playing ->
                    state
                        .withoutBalls()
                        .in(new Result(limitFrom(timeUp.at(), SnowballFightRules.RESULT)));
                case Result result -> state.in(new Over());
                case Over over -> state;
              });
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
    };
  }

  private static RoundStep<SnowballFight> acted(
      SnowballFight state, PlayerActed acted, TimeLimit limit) {
    Nickname player = acted.player();
    int now = (int) Duration.between(limit.start(), acted.at()).toMillis();
    int time = timeOf(acted.input(), now);
    Optional<Thrower> free =
        state
            .thrower(player)
            .filter(thrower -> !thrower.isFrozenAt(time) && !state.hasBallInTheAir(player));
    if (free.isEmpty()) {
      return RoundStep.light(state, List.of());
    }
    Thrower thrower = free.get();
    return switch (SnowballCommand.of(acted.input().text())) {
      case SnowballCommand.Turn turn when thrower.duckedAt() == null ->
          changed(state, thrower.walking(thrower.walk().turnedAt(time, turn.degrees()), time));
      case SnowballCommand.Stop stop when thrower.duckedAt() == null ->
          changed(state, thrower.walking(thrower.walk().stoppedAt(time), time));
      case SnowballCommand.Duck duck when thrower.duckedAt() == null ->
          changed(state, thrower.ducked(time));
      case SnowballCommand.Stand stand when thrower.duckedAt() != null ->
          changed(state, thrower.stoodUp(time, thrower.duckedAt()));
      case SnowballCommand.Throw aimed
          when thrower.duckedAt() == null && thrower.balls().contains(aimed.kind()) ->
          thrown(state, thrower, aimed, time, now);
      default -> RoundStep.light(state, List.of());
    };
  }

  /**
   * When the player acted, in milliseconds since the fight began. The device says it, so that a
   * slow connection does not cost time, but only within what a connection explains.
   */
  private static int timeOf(RoundInput input, int now) {
    int said = Objects.requireNonNull(input.durationMillis());
    return Math.clamp(said, Math.max(0, now - SnowballFightRules.LATEST_MILLIS), Math.max(0, now));
  }

  private static RoundStep<SnowballFight> changed(SnowballFight state, Thrower thrower) {
    return RoundStep.light(
        state.changing(thrower.player(), before -> thrower), List.of(changeOf(thrower)));
  }

  private static ForEveryone changeOf(Thrower thrower) {
    return new ForEveryone(new ThrowerChanged(SeenThrower.of(thrower)));
  }

  private static RoundStep<SnowballFight> thrown(
      SnowballFight state, Thrower thrower, SnowballCommand.Throw aimed, int time, int now) {
    Snowball ball = Flight.started(state, thrower, aimed, time);
    Thrower after = thrower.afterThrowing(aimed.kind(), time);
    // Nobody counts ticks while no ball is in the air.
    int tick = state.flying().isEmpty() ? now / SnowballFightRules.TICK_MILLIS : state.tick();
    return RoundStep.light(
        state
            .changing(thrower.player(), before -> after)
            .withThrown(ball)
            .atTick(Math.max(tick, state.tick())),
        List.of(changeOf(after), new ForEveryone(new SnowballThrown(ball))));
  }

  /**
   * Every player of the round may always send something, because a throw can still be on its way
   * when the fight ends; what does not fit the phase stays without effect.
   */
  @Override
  public boolean allows(SnowballFight state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(state.phase() instanceof Over)
        && state.thrower(player).isPresent();
  }

  @Override
  public void checkInput(
      SnowballFight state, Nickname player, RoundAction action, RoundInput input) {
    SnowballCommand.of(input.text());
    if (input.durationMillis() == null) {
      throw new RejectionException("Das geht bei der Schneeballschlacht nicht.");
    }
  }

  @Override
  public SnowballFightView viewFor(SnowballFight state, Viewer viewer) {
    return SnowballFightView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(SnowballFight state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit());
      case Playing playing -> Optional.of(playing.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  /** Only while balls are in the air there is something to work out. */
  @Override
  public Optional<Instant> wakeUpAt(SnowballFight state) {
    return state.phase() instanceof Playing(TimeLimit limit) && !state.flying().isEmpty()
        ? Optional.of(SnowballFightRules.tickAfter(limit.start(), state.tick() + 1))
            .filter(next -> next.isBefore(limit.end()))
        : Optional.empty();
  }

  /** The start of the fight, from which every device works out where the balls are. */
  @Override
  public Optional<Instant> signalAt(SnowballFight state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit().end());
      case Playing playing -> Optional.of(playing.timeLimit().start());
      case Result result -> Optional.empty();
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(SnowballFight state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(SnowballFight state, Nickname bot, BotLevel level) {
    return state.phase() instanceof Playing(TimeLimit limit)
        ? state.thrower(bot).flatMap(thrower -> SnowballBots.fights(state, thrower, level, limit))
        : Optional.empty();
  }
}

package de.friendsduel.round.blindstopwatch;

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
import de.friendsduel.round.blindstopwatch.BlindStopwatchEffect.StopwatchRevealed;
import de.friendsduel.round.blindstopwatch.HeatResult.Ranked;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Over;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Running;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Showing;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * A clock runs visibly for 3 seconds, then blind; everyone stops it as close to the target as they
 * can. The devices measure the time themselves, from the frame where the clock starts to the touch,
 * so the speed of a connection does not count. The team of the closest stop gets the points of the
 * heat.
 */
@Component
class BlindStopwatchRoundType implements RoundType<BlindStopwatchSettings, BlindStopwatch> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Die Uhr wird nach 3 Sekunden blind. Stoppe so nah wie möglich am Ziel.",
          List.of(
              "Eine Uhr läuft los und zeigt dir die Zielzeit.",
              "Nach 3 Sekunden wird sie blind, du zählst im Kopf weiter.",
              "Stoppe so nah wie möglich am Ziel."),
          Lineup.EVERYONE,
          2);

  static final Duration COUNTDOWN = Duration.ofSeconds(3);

  /** A press over a slow connection may arrive this long after the last moment to stop. */
  static final Duration GRACE = Duration.ofSeconds(2);

  static final Duration SHOWING = Duration.ofSeconds(10);

  static final int LATEST_REPORTED_MILLIS = 60_000;

  @Override
  public String id() {
    return "blindStopwatch";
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
    return "Blind-Stoppuhr";
  }

  @Override
  public BlindStopwatchSettings defaultSettings() {
    return new BlindStopwatchSettings(3, StopwatchTarget.TEN, 15);
  }

  @Override
  public Class<BlindStopwatchSettings> settingsType() {
    return BlindStopwatchSettings.class;
  }

  @Override
  public Class<BlindStopwatch> stateType() {
    return BlindStopwatch.class;
  }

  @Override
  public BlindStopwatch start(BlindStopwatchSettings settings, RoundStart start) {
    List<Integer> targets = Targets.of(settings.target(), start.seed(), settings.rounds());
    return new BlindStopwatch(
        settings,
        start.teams(),
        targets,
        0,
        runningFrom(start.at(), targets.getFirst()),
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  private static Running runningFrom(Instant at, int target) {
    Instant startAt = at.plus(COUNTDOWN);
    return new Running(
        startAt,
        startAt.plusSeconds(target + (long) StopwatchScoring.MOST_SECONDS_OVER).plus(GRACE));
  }

  @Override
  public RoundStep<BlindStopwatch> handle(BlindStopwatch state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Running -> stopped(state, acted);
      case WakeUp wakeUp when state.phase() instanceof Running -> revealed(state, wakeUp.at());
      case TimeUp timeUp when state.phase() instanceof Showing ->
          RoundStep.withoutEffects(
              state.isLastHeat()
                  ? state.in(new Over())
                  : state.nextHeat(
                      runningFrom(timeUp.at(), state.targets().get(state.heat() + 1))));
      case PlayerLeft left when state.phase() instanceof Running -> {
        BlindStopwatch without = state.without(left.player());
        yield without.everyoneHasStopped()
            ? revealed(without, left.at())
            : RoundStep.withoutEffects(without);
      }
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<BlindStopwatch> stopped(BlindStopwatch state, PlayerActed acted) {
    BlindStopwatch withStop =
        state.with(
            new Stop(acted.player(), Objects.requireNonNull(acted.input().durationMillis())));
    return withStop.everyoneHasStopped()
        ? revealed(withStop, acted.at())
        : RoundStep.withoutEffects(withStop);
  }

  private static RoundStep<BlindStopwatch> revealed(BlindStopwatch state, Instant at) {
    HeatResult result =
        StopwatchScoring.score(
            state.players(), state.stops(), state.target(), state.settings().points());
    Showing showing = new Showing(new TimeLimit(at, at.plus(SHOWING)), result);
    StopwatchRevealed effect =
        new StopwatchRevealed(
            result.ranking().stream().filter(Ranked::best).map(r -> r.player().value()).toList(),
            result.winners());
    return new RoundStep<>(state.scored(showing), List.of(new ForEveryone(effect)));
  }

  /**
   * Everyone of the round may press while a heat runs, also after stopping: whether someone has
   * stopped must not show in who is at turn. A second stop is rejected in {@link #checkInput}. The
   * countdown and the end of the time to stop are checked on the device.
   */
  @Override
  public boolean allows(BlindStopwatch state, Nickname player, RoundAction action) {
    return action == RoundAction.BUZZ
        && state.phase() instanceof Running
        && state.takesPart(player);
  }

  @Override
  public void checkInput(
      BlindStopwatch state, Nickname player, RoundAction action, RoundInput input) {
    Integer millis = input.durationMillis();
    if (millis == null) {
      throw new RejectionException("Bitte drücke den Knopf der Runde.");
    }
    if (millis < 0 || millis > LATEST_REPORTED_MILLIS) {
      throw new RejectionException("Diese Zeit kann nicht stimmen.");
    }
    if (state.stopOf(player).isPresent()) {
      throw new RejectionException("Du hast in diesem Durchgang schon gestoppt.");
    }
  }

  @Override
  public BlindStopwatchView viewFor(BlindStopwatch state, Viewer viewer) {
    return BlindStopwatchView.of(state, viewer);
  }

  /** Only while the result shows: a time bar during a heat would give away the passing time. */
  @Override
  public Optional<TimeLimit> timeLimit(BlindStopwatch state) {
    return state.phase() instanceof Showing showing
        ? Optional.of(showing.timeLimit())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> wakeUpAt(BlindStopwatch state) {
    return state.phase() instanceof Running running
        ? Optional.of(running.deadline())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> signalAt(BlindStopwatch state) {
    return state.phase() instanceof Running running
        ? Optional.of(running.startAt())
        : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(BlindStopwatch state, Nickname bot, BotLevel level) {
    return BlindStopwatchBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(BlindStopwatch state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

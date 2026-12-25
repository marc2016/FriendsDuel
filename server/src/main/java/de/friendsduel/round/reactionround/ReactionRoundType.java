package de.friendsduel.round.reactionround;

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
import de.friendsduel.round.reactionround.HeatResult.Ranked;
import de.friendsduel.round.reactionround.ReactionPhase.Over;
import de.friendsduel.round.reactionround.ReactionPhase.Showing;
import de.friendsduel.round.reactionround.ReactionPhase.Waiting;
import de.friendsduel.round.reactionround.ReactionRoundEffect.ReactionRoundScored;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Everyone waits for a signal; the team of the fastest valid reaction gets the points of the heat.
 * The devices measure the reaction themselves, from the frame that shows the signal to the touch,
 * so the speed of a connection does not count. The server scores once everyone has pressed, at the
 * latest {@link #TIME_TO_REPORT} after the signal.
 */
@Component
class ReactionRoundType implements RoundType<ReactionRoundSettings, ReactionRound> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Alle warten auf das Signal. Wer danach als Erster drückt, gewinnt den Punkt. Wer zu früh drückt, setzt diesen Durchgang aus.",
          List.of(
              "Alle warten auf das Signal „JETZT!“.",
              "Wer danach als Erster drückt, holt die Punkte für sein Team.",
              "Wer zu früh drückt, setzt diesen Durchgang aus."),
          Lineup.EVERYONE,
          5);

  /** The 3 seconds to react plus 2 seconds for a press over a slow connection. */
  static final Duration TIME_TO_REPORT = Duration.ofSeconds(5);

  static final Duration SHOWING = Duration.ofSeconds(6);

  static final int EARLIEST_REPORTED_MILLIS = -10_000;
  static final int LATEST_REPORTED_MILLIS = 60_000;

  @Override
  public String id() {
    return "reactionRound";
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
    return "Reaktionsrunde";
  }

  @Override
  public ReactionRoundSettings defaultSettings() {
    return new ReactionRoundSettings(5, 10);
  }

  @Override
  public Class<ReactionRoundSettings> settingsType() {
    return ReactionRoundSettings.class;
  }

  @Override
  public Class<ReactionRound> stateType() {
    return ReactionRound.class;
  }

  @Override
  public ReactionRound start(ReactionRoundSettings settings, RoundStart start) {
    return new ReactionRound(
        settings,
        start.teams(),
        start.seed(),
        0,
        waitingFrom(start.at(), start.seed(), 0),
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  private static Waiting waitingFrom(Instant at, long seed, int heat) {
    Instant signalAt = at.plus(WaitingTime.of(seed, heat));
    return new Waiting(signalAt, signalAt.plus(TIME_TO_REPORT));
  }

  @Override
  public RoundStep<ReactionRound> handle(ReactionRound state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Waiting -> pressed(state, acted);
      case WakeUp wakeUp when state.phase() instanceof Waiting -> scored(state, wakeUp.at());
      case TimeUp timeUp when state.phase() instanceof Showing ->
          RoundStep.withoutEffects(
              state.isLastHeat()
                  ? state.in(new Over())
                  : state.nextHeat(waitingFrom(timeUp.at(), state.seed(), state.heat() + 1)));
      case PlayerLeft left when state.phase() instanceof Waiting -> {
        ReactionRound without = state.without(left.player());
        yield without.everyoneHasPressed()
            ? scored(without, left.at())
            : RoundStep.withoutEffects(without);
      }
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<ReactionRound> pressed(ReactionRound state, PlayerActed acted) {
    ReactionRound withPress =
        state.with(
            new Press(acted.player(), Objects.requireNonNull(acted.input().durationMillis())));
    return withPress.everyoneHasPressed()
        ? scored(withPress, acted.at())
        : RoundStep.withoutEffects(withPress);
  }

  private static RoundStep<ReactionRound> scored(ReactionRound state, Instant at) {
    HeatResult result =
        ReactionScoring.score(state.players(), state.presses(), state.settings().points());
    Showing showing = new Showing(new TimeLimit(at, at.plus(SHOWING)), result);
    ReactionRoundScored effect =
        new ReactionRoundScored(
            namesOf(result.ranking().stream().filter(Ranked::winner).toList()),
            result.winners(),
            namesOf(
                result.ranking().stream()
                    .filter(ranked -> ranked.outcome() == ReactionOutcome.FALSE_START)
                    .toList()));
    return new RoundStep<>(state.scored(showing), List.of(new ForEveryone(effect)));
  }

  private static List<String> namesOf(List<Ranked> ranked) {
    return ranked.stream().map(r -> r.player().value()).toList();
  }

  /**
   * Everyone of the round may press while a heat waits, also after pressing: whether someone has
   * pressed must not show in who is at turn. A second press is rejected in {@link #checkInput}.
   */
  @Override
  public boolean allows(ReactionRound state, Nickname player, RoundAction action) {
    return action == RoundAction.BUZZ
        && state.phase() instanceof Waiting
        && state.takesPart(player);
  }

  @Override
  public void checkInput(
      ReactionRound state, Nickname player, RoundAction action, RoundInput input) {
    Integer millis = input.durationMillis();
    if (millis == null) {
      throw new RejectionException("Bitte drücke den Knopf der Runde.");
    }
    if (millis < EARLIEST_REPORTED_MILLIS || millis > LATEST_REPORTED_MILLIS) {
      throw new RejectionException("Diese Zeit kann nicht stimmen.");
    }
    if (state.pressOf(player).isPresent()) {
      throw new RejectionException("Du hast in diesem Durchgang schon gedrückt.");
    }
  }

  @Override
  public ReactionRoundView viewFor(ReactionRound state, Viewer viewer) {
    return ReactionRoundView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(ReactionRound state) {
    return state.phase() instanceof Showing showing
        ? Optional.of(showing.timeLimit())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> wakeUpAt(ReactionRound state) {
    return state.phase() instanceof Waiting waiting
        ? Optional.of(waiting.deadline())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> signalAt(ReactionRound state) {
    return state.phase() instanceof Waiting waiting
        ? Optional.of(waiting.signalAt())
        : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(ReactionRound state, Nickname bot, BotLevel level) {
    return ReactionRoundBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(ReactionRound state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

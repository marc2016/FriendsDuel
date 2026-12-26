package de.friendsduel.round.estimationduel;

import de.friendsduel.estimation.EstimationCatalog;
import de.friendsduel.estimation.EstimationPack;
import de.friendsduel.estimation.EstimationQuestion;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.estimationduel.EstimationDuelChoices.EstimationDuelPack;
import de.friendsduel.round.estimationduel.EstimationDuelEffect.EstimationDuelEstimated;
import de.friendsduel.round.estimationduel.EstimationDuelEffect.EstimationDuelRevealed;
import de.friendsduel.round.estimationduel.EstimationPhase.Estimating;
import de.friendsduel.round.estimationduel.EstimationPhase.Over;
import de.friendsduel.round.estimationduel.EstimationPhase.Revealing;
import de.friendsduel.round.estimationduel.EstimationPhase.Suspense;
import de.friendsduel.round.estimationduel.QuestionResult.ScoredEstimate;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
class EstimationDuelRoundType implements RoundType<EstimationDuelSettings, EstimationDuel> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Gesucht ist eine Zahl, und alle schätzen gleichzeitig und geheim. Wer am nächsten dran ist, holt die Punkte für sein Team.",
          List.of(
              "Eine Frage mit einer Zahl als Antwort erscheint.",
              "Alle tippen gleichzeitig und geheim ihre Schätzung.",
              "Die nächste Schätzung holt die Punkte für ihr Team."),
          Lineup.EVERYONE,
          5);

  static final Duration REVEAL = Duration.ofSeconds(12);

  private final EstimationCatalog catalog;
  private final ShowPace pace;

  EstimationDuelRoundType(EstimationCatalog catalog) {
    this(catalog, ShowPace.NONE);
  }

  @Autowired
  EstimationDuelRoundType(EstimationCatalog catalog, ShowPace pace) {
    this.catalog = catalog;
    this.pace = pace;
  }

  @Override
  public String id() {
    return "estimationDuel";
  }

  @Override
  public String name() {
    return "Schätzduell";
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
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public String notOfferedReason() {
    return "Der Katalog hat keine Schätzfragen.";
  }

  @Override
  public EstimationDuelSettings defaultSettings() {
    return new EstimationDuelSettings(5, null, null, 30, 10, 5);
  }

  @Override
  public Class<EstimationDuelSettings> settingsType() {
    return EstimationDuelSettings.class;
  }

  @Override
  public void checkSettings(EstimationDuelSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    EstimationPack pack =
        catalog.allPacks().stream()
            .filter(known -> known.id().equals(settings.pack()))
            .findFirst()
            .orElseThrow(() -> new RejectionException("Dieses Paket gibt es im Katalog nicht."));
    if (!pack.name().equals(settings.packName())) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new EstimationDuelChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new EstimationDuelPack(pack.id(), pack.name(), pack.selectableQuestions() > 0))
                .toList()));
  }

  @Override
  public Class<EstimationDuel> stateType() {
    return EstimationDuel.class;
  }

  @Override
  public EstimationDuel start(EstimationDuelSettings settings, RoundStart start) {
    List<EstimationQuestion> questions =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.questions(), Set.of());
    questions.forEach(question -> catalog.markAsked(question.id()));
    EstimationPhase phase = questions.isEmpty() ? new Over() : estimatingFrom(start.at(), settings);
    return new EstimationDuel(
        settings,
        start.teams(),
        questions,
        0,
        phase,
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Override
  public RoundStep<EstimationDuel> handle(EstimationDuel state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER && state.phase() instanceof Estimating ->
          estimated(state, acted);
      case TimeUp timeUp when state.phase() instanceof Estimating -> uncovered(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Suspense -> revealed(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(
              state.isLastQuestion()
                  ? state.in(new Over())
                  : state.next(estimatingFrom(timeUp.at(), state.settings())));
      case PlayerLeft left when state.phase() instanceof Estimating ->
          leftWhileEstimating(state, left);
      case PlayerLeft left when !(state.phase() instanceof Over) ->
          RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static Estimating estimatingFrom(Instant at, EstimationDuelSettings settings) {
    return new Estimating(new TimeLimit(at, at.plusSeconds(settings.secondsToEstimate())));
  }

  private RoundStep<EstimationDuel> estimated(EstimationDuel state, PlayerActed acted) {
    long value = EstimateText.valueOf(Objects.requireNonNull(acted.input().text()));
    EstimationDuel withEstimate = state.with(new PlayerEstimate(acted.player(), value, acted.at()));
    RoundEffect estimatedEffect =
        new ForEveryone(new EstimationDuelEstimated(acted.player().value()));
    if (!withEstimate.everyoneEstimated()) {
      return new RoundStep<>(withEstimate, List.of(estimatedEffect));
    }
    RoundStep<EstimationDuel> reveal = uncovered(withEstimate, acted.at());
    return new RoundStep<>(
        reveal.state(),
        Stream.concat(Stream.of(estimatedEffect), reveal.effects().stream()).toList());
  }

  private RoundStep<EstimationDuel> leftWhileEstimating(EstimationDuel state, PlayerLeft left) {
    EstimationDuel withoutPlayer = state.without(left.player()).withoutEstimateOf(left.player());
    return withoutPlayer.everyoneEstimated()
        ? uncovered(withoutPlayer, left.at())
        : RoundStep.withoutEffects(withoutPlayer);
  }

  /** Uncovers the estimates one by one before the result, if there are any. */
  private RoundStep<EstimationDuel> uncovered(EstimationDuel state, Instant at) {
    Duration suspense = pace.suspenseFor(state.estimates().size());
    return suspense.isPositive()
        ? RoundStep.withoutEffects(state.in(new Suspense(new TimeLimit(at, at.plus(suspense)))))
        : revealed(state, at);
  }

  private static RoundStep<EstimationDuel> revealed(EstimationDuel state, Instant at) {
    QuestionResult result =
        EstimationScoring.scored(
            state.question().answer(),
            state.estimates(),
            state.teamOfEachPlayer(),
            state.settings().points(),
            state.settings().bullseyeBonus());
    List<String> bullseyes =
        result.estimates().stream()
            .filter(ScoredEstimate::bullseye)
            .map(estimate -> estimate.player().value())
            .toList();
    return new RoundStep<>(
        state
            .scoring(result.points())
            .in(new Revealing(new TimeLimit(at, at.plus(REVEAL)), result)),
        List.of(
            new ForEveryone(
                new EstimationDuelRevealed(result.winners(), bullseyes, result.points()))));
  }

  @Override
  public boolean allows(EstimationDuel state, Nickname player, RoundAction action) {
    return switch (action) {
      case ANSWER ->
          state.phase() instanceof Estimating
              && state.participates(player)
              && state.estimateOf(player).isEmpty();
      case BUZZ, SUGGEST, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(
      EstimationDuel state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER) {
      if (input.text() == null) {
        throw new RejectionException("Bitte gib eine ganze Zahl ein.");
      }
      EstimateText.valueOf(input.text());
    }
  }

  @Override
  public EstimationDuelView viewFor(EstimationDuel state, Viewer viewer) {
    return EstimationDuelView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(EstimationDuel state) {
    return switch (state.phase()) {
      case Estimating estimating -> Optional.of(estimating.timeLimit());
      case Suspense suspense -> Optional.of(suspense.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(EstimationDuel state, Nickname bot, BotLevel level) {
    return EstimationDuelBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      EstimationDuel state, Nickname bot, BotLevel level, BotMind mind) {
    return EstimationDuelBot.thinkingMoveOf(state, bot, level, mind);
  }

  @Override
  public Optional<Instant> questionStartsAt(EstimationDuel state) {
    return state.phase() instanceof Estimating estimating
        ? Optional.of(estimating.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(EstimationDuel state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(EstimationDuel state, Nickname player) {
    return CatalogEntry.at(
        state.questions(),
        state.current(),
        question ->
            new CatalogEntry(
                question.id(),
                question.question() + " Antwort: " + question.answer() + " " + question.unit()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(EstimationDuel state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

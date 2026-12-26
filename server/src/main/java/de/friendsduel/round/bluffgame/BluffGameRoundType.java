package de.friendsduel.round.bluffgame;

import de.friendsduel.bluff.BluffCatalog;
import de.friendsduel.bluff.BluffMatcher;
import de.friendsduel.bluff.BluffPack;
import de.friendsduel.bluff.BluffQuestion;
import de.friendsduel.bluff.BluffQuestionRules;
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
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import de.friendsduel.round.bluffgame.BluffGameChoices.BluffGamePack;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameAuthorsShown;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameBluffed;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameTruthShown;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameVoted;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameVotesShown;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameVotingStarted;
import de.friendsduel.round.bluffgame.BluffPhase.Bluffing;
import de.friendsduel.round.bluffgame.BluffPhase.Over;
import de.friendsduel.round.bluffgame.BluffPhase.Revealing;
import de.friendsduel.round.bluffgame.BluffPhase.Voting;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

@Component
class BluffGameRoundType implements RoundType<BluffGameSettings, BluffGame> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Zu einer kniffligen Quizfrage erfindet jeder eine glaubhafte Antwort. Dann tippen alle auf die echte: Punkte gibt es fürs Finden der Wahrheit und für jeden, der auf den eigenen Bluff hereinfällt.",
          List.of(
              "Zu einer kniffligen Quizfrage erfindet jeder eine glaubhafte Antwort.",
              "Dann tippen alle auf die Antwort, die sie für echt halten.",
              "Punkte gibt es für die Wahrheit und für jeden, der deinem Bluff glaubt."),
          Lineup.EVERYONE,
          10);

  static final Duration REVEAL = Duration.ofSeconds(18);
  static final Duration AUTHORS_AFTER = Duration.ofSeconds(5);
  static final Duration TRUTH_AFTER = Duration.ofSeconds(10);
  static final String HIT_TRUTH = "Das ist die richtige Antwort! Denk dir eine andere aus.";

  private final BluffCatalog catalog;

  BluffGameRoundType(BluffCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "bluffGame";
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
  public boolean playableAlone() {
    return true;
  }

  @Override
  public String name() {
    return "Bluff-Quiz";
  }

  @Override
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public String notOfferedReason() {
    return "Der Katalog hat keine Bluff-Fragen.";
  }

  @Override
  public BluffGameSettings defaultSettings() {
    return new BluffGameSettings(5, null, null, 60, 30, 10, 5);
  }

  @Override
  public Class<BluffGameSettings> settingsType() {
    return BluffGameSettings.class;
  }

  @Override
  public void checkSettings(BluffGameSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    BluffPack pack =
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
        new BluffGameChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new BluffGamePack(pack.id(), pack.name(), pack.selectableQuestions() > 0))
                .toList()));
  }

  @Override
  public Class<BluffGame> stateType() {
    return BluffGame.class;
  }

  @Override
  public BluffGame start(BluffGameSettings settings, RoundStart start) {
    List<BluffQuestion> questions =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.questions(), Set.of());
    questions.forEach(question -> catalog.markAsked(question.id()));
    BluffPhase phase = questions.isEmpty() ? new Over() : bluffingFrom(start.at(), settings);
    return new BluffGame(
        settings,
        start.teams(),
        questions,
        0,
        phase,
        List.of(),
        Set.of(),
        List.of(),
        start.seed(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Override
  public RoundStep<BluffGame> handle(BluffGame state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER && state.phase() instanceof Bluffing ->
          bluffed(state, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.SUGGEST && state.phase() instanceof Voting ->
          voted(state, acted);
      case TimeUp timeUp when state.phase() instanceof Bluffing ->
          votingStarted(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Voting -> revealed(state, timeUp.at());
      case WakeUp wakeUp when state.phase() instanceof Revealing revealing ->
          nextStep(state, revealing);
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(
              state.isLastQuestion()
                  ? state.in(new Over())
                  : state.next(bluffingFrom(timeUp.at(), state.settings())));
      case PlayerLeft left when state.phase() instanceof Bluffing -> {
        BluffGame without = state.without(left.player()).withoutBluffOf(left.player());
        yield without.everyoneBluffed()
            ? votingStarted(without, left.at())
            : RoundStep.withoutEffects(without);
      }
      case PlayerLeft left when state.phase() instanceof Voting -> {
        BluffGame without = state.without(left.player()).withoutVoteOf(left.player());
        yield without.everyoneVoted()
            ? revealed(without, left.at())
            : RoundStep.withoutEffects(without);
      }
      case PlayerLeft left when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static Bluffing bluffingFrom(Instant at, BluffGameSettings settings) {
    return new Bluffing(new TimeLimit(at, at.plusSeconds(settings.secondsToBluff())));
  }

  static boolean hitsTruth(BluffQuestion question, String bluff) {
    return BluffMatcher.nearlyEqualToAny(
        bluff, Stream.concat(Stream.of(question.answer()), question.variants().stream()).toList());
  }

  private static RoundStep<BluffGame> bluffed(BluffGame state, PlayerActed acted) {
    String text = Objects.requireNonNull(acted.input().text()).strip();
    if (hitsTruth(state.question(), text)) {
      return RoundStep.withoutEffects(state.hittingTruth(acted.player()));
    }
    BluffGame withBluff = state.with(new PlayerBluff(acted.player(), text, acted.at()));
    RoundEffect bluffedEffect = new ForEveryone(new BluffGameBluffed(acted.player().value()));
    if (!withBluff.everyoneBluffed()) {
      return new RoundStep<>(withBluff, List.of(bluffedEffect));
    }
    return prepended(bluffedEffect, votingStarted(withBluff, acted.at()));
  }

  private static RoundStep<BluffGame> voted(BluffGame state, PlayerActed acted) {
    int choice = Objects.requireNonNull(acted.input().choice());
    BluffGame withVote = state.with(new PlayerVote(acted.player(), choice));
    RoundEffect votedEffect = new ForEveryone(new BluffGameVoted(acted.player().value()));
    if (!withVote.everyoneVoted()) {
      return new RoundStep<>(withVote, List.of(votedEffect));
    }
    return prepended(votedEffect, revealed(withVote, acted.at()));
  }

  private static RoundStep<BluffGame> prepended(RoundEffect effect, RoundStep<BluffGame> step) {
    return new RoundStep<>(
        step.state(), Stream.concat(Stream.of(effect), step.effects().stream()).toList());
  }

  private static RoundStep<BluffGame> votingStarted(BluffGame state, Instant at) {
    BluffQuestion question = state.question();
    List<BallotAnswer> ballot =
        BallotBuilder.build(
            question.answer(), state.bluffs(), question.decoys(), state.seed(), state.current());
    return new RoundStep<>(
        state.in(
            new Voting(
                new TimeLimit(at, at.plusSeconds(state.settings().secondsToVote())), ballot)),
        List.of(new ForEveryone(new BluffGameVotingStarted(ballot.size()))));
  }

  private static RoundStep<BluffGame> revealed(BluffGame state, Instant at) {
    List<BallotAnswer> ballot = ((Voting) state.phase()).ballot();
    QuestionResult result =
        BluffScoring.scored(
            ballot,
            state.votes(),
            state.teamOfEachPlayer(),
            state.removed(),
            state.hitTruth(),
            state.settings().pointsForTruth(),
            state.settings().pointsPerFooled());
    return new RoundStep<>(
        state
            .scoring(result.points())
            .in(new Revealing(new TimeLimit(at, at.plus(REVEAL)), ballot, result, 1)),
        List.of(new ForEveryone(new BluffGameVotesShown(state.votes().size()))));
  }

  private static RoundStep<BluffGame> nextStep(BluffGame state, Revealing revealing) {
    if (revealing.step() >= 3) {
      return RoundStep.withoutEffects(state);
    }
    int step = revealing.step() + 1;
    BluffGame next =
        state.in(
            new Revealing(revealing.timeLimit(), revealing.ballot(), revealing.result(), step));
    Record effect =
        step == 2
            ? new BluffGameAuthorsShown(fooledBy(revealing))
            : new BluffGameTruthShown(revealing.result().points());
    return new RoundStep<>(next, List.of(new ForEveryone(effect)));
  }

  private static Map<String, List<String>> fooledBy(Revealing revealing) {
    Map<String, List<String>> fooledBy = new LinkedHashMap<>();
    revealing.ballot().stream()
        .filter(answer -> answer.kind() == Kind.BLUFF)
        .forEach(answer -> {
          List<String> voters =
              revealing.result().of(answer.number()).voters().stream()
                  .map(Nickname::value)
                  .toList();
          if (!voters.isEmpty()) {
            answer.authors().forEach(author -> fooledBy.put(author.value(), voters));
          }
        });
    return Map.copyOf(fooledBy);
  }

  @Override
  public boolean allows(BluffGame state, Nickname player, RoundAction action) {
    return switch (action) {
      case ANSWER ->
          state.phase() instanceof Bluffing
              && state.participates(player)
              && state.bluffOf(player).isEmpty();
      case SUGGEST ->
          state.phase() instanceof Voting
              && state.participates(player)
              && state.voteOf(player).isEmpty();
      case BUZZ, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(BluffGame state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER) {
      String text = input.text() == null ? "" : input.text().strip();
      if (text.isEmpty()) {
        throw new RejectionException("Bitte schreib eine Antwort.");
      }
      if (text.length() > BluffQuestionRules.MAX_LENGTH) {
        throw new RejectionException("Die Antwort ist zu lang.");
      }
    }
    if (action == RoundAction.SUGGEST && state.phase() instanceof Voting voting) {
      BallotAnswer chosen =
          voting.ballot().stream()
              .filter(answer -> input.choice() != null && answer.number() == input.choice())
              .findFirst()
              .orElseThrow(() -> new RejectionException("Diese Antwort gibt es nicht."));
      if (chosen.isBy(player)) {
        throw new RejectionException("Das ist deine eigene Antwort.");
      }
    }
  }

  @Override
  public BluffGameView viewFor(BluffGame state, Viewer viewer) {
    return BluffGameView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(BluffGame state) {
    return switch (state.phase()) {
      case Bluffing bluffing -> Optional.of(bluffing.timeLimit());
      case Voting voting -> Optional.of(voting.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(BluffGame state) {
    if (!(state.phase() instanceof Revealing revealing)) {
      return Optional.empty();
    }
    Instant start = revealing.timeLimit().start();
    return switch (revealing.step()) {
      case 1 -> Optional.of(start.plus(AUTHORS_AFTER));
      case 2 -> Optional.of(start.plus(TRUTH_AFTER));
      default -> Optional.empty();
    };
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      BluffGame state, Nickname bot, BotLevel level, BotMind mind) {
    return BluffGameBot.moveOf(state, bot, level, mind);
  }

  @Override
  public Optional<Instant> questionStartsAt(BluffGame state) {
    return state.phase() instanceof Bluffing bluffing
        ? Optional.of(bluffing.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(BluffGame state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(BluffGame state, Nickname player) {
    return CatalogEntry.at(
        state.questions(),
        state.current(),
        question ->
            new CatalogEntry(
                question.id(), question.question() + " Antwort: " + question.answer()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(BluffGame state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

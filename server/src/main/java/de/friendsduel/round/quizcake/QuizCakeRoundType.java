package de.friendsduel.round.quizcake;

import de.friendsduel.quizcake.QuizCatalog;
import de.friendsduel.quizcake.QuizQuestion;
import de.friendsduel.quizcake.QuizTopic;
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
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.quizcake.QuizCakeChoices.QuizCakeTopicChoice;
import de.friendsduel.round.quizcake.QuizCakeEffect.QuizCakeRevealed;
import de.friendsduel.round.quizcake.QuizCakePhase.Answering;
import de.friendsduel.round.quizcake.QuizCakePhase.Choosing;
import de.friendsduel.round.quizcake.QuizCakePhase.Over;
import de.friendsduel.round.quizcake.QuizCakePhase.Revealing;
import de.friendsduel.round.quizcake.QuizCakePhase.Voting;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class QuizCakeRoundType implements RoundType<QuizCakeSettings, QuizCake> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Quiz mit Themen, die ihr euch aussucht: Für richtige Antworten sammelt jedes Team Tortenstücke, eines je Thema. Wer hat die Torte zuerst voll?",
          List.of(
              "Reihum wählt einer aus dem Team am Zug ein Thema.",
              "Alle tippen eine von vier Antworten an, im Team zählt die Mehrheit.",
              "Richtig bringt das Tortenstück. Liegt ihr falsch, kann es das andere Team holen."),
          Lineup.EVERYONE,
          8);

  static final Duration VOTE = Duration.ofSeconds(40);
  static final Duration CHOICE = Duration.ofSeconds(20);
  static final Duration REVEAL = Duration.ofSeconds(8);

  /** How many topics a player may wish for. */
  static final int MOST_WISHES = 3;

  private final QuizCatalog catalog;

  QuizCakeRoundType(QuizCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "quizCake";
  }

  @Override
  public String name() {
    return "Quiztorte";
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
    return playable().count() >= QuizCakeSettings.FEWEST_PIECES;
  }

  @Override
  public String notOfferedReason() {
    return "Der Katalog hat zu wenige Themen mit Fragen.";
  }

  private Stream<QuizTopic> playable() {
    return catalog.topics().stream().filter(topic -> topic.selectableQuestions() > 0);
  }

  @Override
  public QuizCakeSettings defaultSettings() {
    return new QuizCakeSettings(12, true, List.of(), null, 20, 10);
  }

  @Override
  public Class<QuizCakeSettings> settingsType() {
    return QuizCakeSettings.class;
  }

  @Override
  public void checkSettings(QuizCakeSettings settings) {
    Set<String> known =
        catalog.topics().stream().map(QuizTopic::id).collect(Collectors.toUnmodifiableSet());
    if (!known.containsAll(settings.topics())) {
      throw new RejectionException("Dieses Thema gibt es im Katalog nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new QuizCakeChoices(
            catalog.topics().stream()
                .map(topic ->
                    new QuizCakeTopicChoice(topic.id(), topic.name(), topic.selectableQuestions()))
                .toList()));
  }

  @Override
  public Class<QuizCake> stateType() {
    return QuizCake.class;
  }

  @Override
  public QuizCake start(QuizCakeSettings settings, RoundStart start) {
    List<QuizPiece> topics =
        playable()
            .filter(topic -> settings.topics().isEmpty() || settings.topics().contains(topic.id()))
            .map(topic -> new QuizPiece(topic.id(), topic.name()))
            .toList();
    boolean vote = settings.playersChoose() && topics.size() > QuizCakeSettings.FEWEST_PIECES;
    QuizCake round =
        new QuizCake(
            settings,
            start.teams(),
            new Random(start.seed()).nextBoolean() ? Team.RED : Team.BLUE,
            start.seed(),
            vote ? topics : List.of(),
            vote ? List.of() : topics,
            0,
            List.of(),
            List.of(),
            -1,
            new Over(),
            Map.of(),
            Set.of(),
            List.of(),
            Map.of(),
            Set.of(),
            Map.of(Team.RED, 0, Team.BLUE, 0));
    if (topics.isEmpty() || !round.hasPlayers()) {
      return round;
    }
    return vote ? round.in(new Voting(lasting(start.at(), VOTE))) : choosing(round, start.at());
  }

  private static TimeLimit lasting(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  private static QuizCake choosing(QuizCake state, Instant at) {
    return state.in(new Choosing(lasting(at, CHOICE), state.chooser()));
  }

  @Override
  public RoundStep<QuizCake> handle(QuizCake state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(state, acted);
      case TimeUp timeUp -> timeUp(state, timeUp.at());
      case PlayerLeft left -> left(state.without(left.player()), left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private RoundStep<QuizCake> acted(QuizCake state, PlayerActed acted) {
    @Nullable Integer choice = acted.input().choice();
    return switch (state.phase()) {
      case Voting voting when acted.action() == RoundAction.ANSWER -> {
        QuizCake finished = state.withFinished(acted.player());
        yield RoundStep.withoutEffects(
            finished.everyoneVoted() ? topicsChosen(finished, acted.at()) : finished);
      }
      case Voting voting when choice != null ->
          RoundStep.withoutEffects(state.withVote(acted.player(), choice));
      case Choosing choosing when choice != null ->
          RoundStep.withoutEffects(asked(state, choice, acted.at()));
      case Answering answering when choice != null -> {
        QuizCake answered = state.withPick(new QuizPick(acted.player(), choice, acted.at()));
        yield answered.everyoneAnswered()
            ? revealed(answered, acted.at())
            : RoundStep.withoutEffects(answered);
      }
      default -> RoundStep.withoutEffects(state);
    };
  }

  private RoundStep<QuizCake> timeUp(QuizCake state, Instant at) {
    return switch (state.phase()) {
      case Voting voting -> RoundStep.withoutEffects(topicsChosen(state, at));
      case Choosing choosing -> {
        List<Integer> missing = state.missingOf(state.atTurn());
        int any = missing.get(chanceOf(state).nextInt(missing.size()));
        yield RoundStep.withoutEffects(asked(state, any, at));
      }
      case Answering answering -> revealed(state, at);
      case Revealing revealing ->
          RoundStep.withoutEffects(
              state.endsAfterThis()
                  ? state.in(new Over())
                  : choosing(state.withNextQuestion(), at));
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<QuizCake> left(QuizCake state, PlayerLeft left) {
    if (!state.hasPlayers()) {
      return RoundStep.withoutEffects(state.in(new Over()));
    }
    return switch (state.phase()) {
      case Voting voting when state.everyoneVoted() ->
          RoundStep.withoutEffects(topicsChosen(state, left.at()));
      case Choosing choosing when choosing.chooser().equals(left.player()) ->
          // The other team may have to take over, and its cake may lack nothing any more.
          RoundStep.withoutEffects(
              state.isFull(state.atTurn()) ? state.in(new Over()) : choosing(state, left.at()));
      case Answering answering when state.everyoneAnswered() -> revealed(state, left.at());
      default -> RoundStep.withoutEffects(state);
    };
  }

  /** The topics with the most wishes make the cake; chance decides between equal ones. */
  private static QuizCake topicsChosen(QuizCake state, Instant at) {
    List<Integer> order =
        new ArrayList<>(IntStream.range(0, state.offered().size()).boxed().toList());
    Collections.shuffle(order, chanceOf(state));
    Map<Integer, Long> wishes =
        state.votes().values().stream()
            .flatMap(Set::stream)
            .collect(Collectors.groupingBy(topic -> topic, Collectors.counting()));
    List<QuizPiece> chosen =
        order.stream()
            .sorted((one, other) ->
                Long.compare(wishes.getOrDefault(other, 0L), wishes.getOrDefault(one, 0L)))
            .limit(QuizCakeSettings.MOST_PIECES)
            .sorted()
            .map(state.offered()::get)
            .toList();
    return choosing(state.withPieces(chosen), at);
  }

  private QuizCake asked(QuizCake state, int piece, Instant at) {
    Set<String> before =
        state.asked().stream().map(QuizQuestion::id).collect(Collectors.toUnmodifiableSet());
    Optional<QuizQuestion> question =
        catalog.pick(
            state.pieces().get(piece).id(),
            Optional.ofNullable(state.settings().difficulty()),
            before);
    if (question.isEmpty()) {
      // Somebody has switched off the whole topic since the round began.
      return state.in(new Over());
    }
    QuizQuestion asked = question.get();
    catalog.markAsked(asked.id());
    List<String> options = new ArrayList<>(asked.wrong());
    options.add(asked.answer());
    Collections.shuffle(options, chanceOf(state));
    return state
        .asking(piece, asked, List.copyOf(options))
        .in(new Answering(lasting(at, Duration.ofSeconds(state.settings().secondsToAnswer()))));
  }

  private static Random chanceOf(QuizCake state) {
    return new Random(state.seed() * 31 + state.current());
  }

  private static RoundStep<QuizCake> revealed(QuizCake state, Instant at) {
    QuizCakeSettings settings = state.settings();
    Team atTurn = state.atTurn();
    Team other = QuizCake.opponentOf(atTurn);
    Map<Team, Integer> options = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      state.optionOf(team).ifPresent(option -> options.put(team, option));
    }
    List<Team> right =
        Stream.of(atTurn, other)
            .filter(team -> Integer.valueOf(state.rightOption()).equals(options.get(team)))
            .toList();
    @Nullable Team pieceFor =
        right.stream()
            .findFirst()
            .filter(team -> !state.cakeOf(team).contains(state.topic()))
            .orElse(null);
    QuizCake served = pieceFor == null ? state : state.withPieceFor(pieceFor);
    Set<Team> justFull = pieceFor != null && served.isFull(pieceFor) ? Set.of(pieceFor) : Set.of();
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      int forTheAnswer =
          !right.contains(team)
              ? 0
              : team == atTurn ? settings.points() : settings.pointsOfTheOthers();
      points.put(
          team, forTheAnswer + (justFull.contains(team) ? settings.pointsForAFullCake() : 0));
    }
    var result = new QuizResult(Map.copyOf(options), Map.copyOf(points), pieceFor, justFull);
    List<Team> wrong =
        Stream.of(Team.values())
            .filter(team -> !right.contains(team) && !state.participantsOf(team).isEmpty())
            .toList();
    return new RoundStep<>(
        served.scoring(points).in(new Revealing(lasting(at, REVEAL), result)),
        List.of(new ForEveryone(new QuizCakeRevealed(result.points(), pieceFor, wrong))));
  }

  @Override
  public boolean allows(QuizCake state, Nickname player, RoundAction action) {
    return switch (action) {
      case SUGGEST -> isVoting(state, player);
      case ANSWER ->
          isVoting(state, player)
              || state.phase() instanceof Choosing choosing && choosing.chooser().equals(player)
              || state.mayAnswer(player);
      case BUZZ, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  private static boolean isVoting(QuizCake state, Nickname player) {
    return state.phase() instanceof Voting
        && state.participates(player)
        && !state.finished().contains(player);
  }

  @Override
  public void checkInput(QuizCake state, Nickname player, RoundAction action, RoundInput input) {
    @Nullable Integer choice = input.choice();
    switch (state.phase()) {
      case Voting voting when action == RoundAction.SUGGEST -> {
        if (choice == null || choice < 0 || choice >= state.offered().size()) {
          throw new RejectionException("Dieses Thema gibt es nicht.");
        }
        Set<Integer> wished = state.votesOf(player);
        if (!wished.contains(choice) && wished.size() >= MOST_WISHES) {
          throw new RejectionException("Du hast schon drei Themen gewählt.");
        }
      }
      case Choosing choosing -> {
        if (choice == null || !state.missingOf(state.atTurn()).contains(choice)) {
          throw new RejectionException("Dieses Thema könnt ihr nicht wählen.");
        }
      }
      case Answering answering -> {
        if (choice == null || choice < 0 || choice >= state.optionsShown().size()) {
          throw new RejectionException("Diese Antwort gibt es nicht.");
        }
      }
      default -> {}
    }
  }

  @Override
  public QuizCakeView viewFor(QuizCake state, Viewer viewer) {
    return QuizCakeView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(QuizCake state) {
    return switch (state.phase()) {
      case Voting voting -> Optional.of(voting.timeLimit());
      case Choosing choosing -> Optional.of(choosing.timeLimit());
      case Answering answering -> Optional.of(answering.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> questionStartsAt(QuizCake state) {
    return state.phase() instanceof Answering answering
        ? Optional.of(answering.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(QuizCake state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(QuizCake state, Nickname player) {
    // While the next topic is chosen the last question can still be reported.
    return CatalogEntry.at(
        state.asked(),
        state.asked().size() - 1,
        question -> new CatalogEntry(question.id(), question.question() + " " + question.answer()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(QuizCake state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(QuizCake state, Nickname bot, BotLevel level) {
    return QuizCakeBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      QuizCake state, Nickname bot, BotLevel level, BotMind mind) {
    return QuizCakeBot.thinkingMoveOf(state, bot, level, mind);
  }
}

package de.friendsduel.round.undercover;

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
import de.friendsduel.round.undercover.UndercoverChoices.UndercoverPackChoice;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverClueGiven;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverGuessAccepted;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverRevealed;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverUnmasked;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverVoted;
import de.friendsduel.round.undercover.UndercoverPhase.Clue;
import de.friendsduel.round.undercover.UndercoverPhase.Guessing;
import de.friendsduel.round.undercover.UndercoverPhase.Over;
import de.friendsduel.round.undercover.UndercoverPhase.Reading;
import de.friendsduel.round.undercover.UndercoverPhase.Revealing;
import de.friendsduel.round.undercover.UndercoverPhase.Suspense;
import de.friendsduel.round.undercover.UndercoverPhase.Voting;
import de.friendsduel.undercover.UndercoverPack;
import de.friendsduel.undercover.WordPair;
import de.friendsduel.undercover.WordPairCatalog;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
class UndercoverRoundType implements RoundType<UndercoverSettings, UndercoverRound> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Alle bekommen dasselbe geheime Wort, nur der Spion ein ähnliches. Reihum gibt jeder einen Hinweis, dann wird abgestimmt: Fliegt der Spion auf, punkten die anderen.",
          List.of(
              "Alle bekommen dasselbe geheime Wort, nur der Spion ein ähnliches.",
              "Reihum gibt jeder einen kurzen Hinweis zu seinem Wort.",
              "Dann wird abgestimmt: Fliegt der Spion auf, punkten die anderen."),
          Lineup.IN_TURN,
          10);

  static final Duration TIME_TO_READ = Duration.ofSeconds(10);
  static final Duration TIME_TO_GUESS = Duration.ofSeconds(30);
  static final Duration TIME_TO_REVEAL = Duration.ofSeconds(15);
  private static final int MIN_PLAYERS_TO_START = 4;
  private static final int MIN_PLAYERS_TO_GO_ON = 3;
  private static final int MAX_CLUE_LENGTH = 30;
  private static final int MAX_GUESS_LENGTH = 40;

  private final WordPairCatalog catalog;
  private final ShowPace pace;

  UndercoverRoundType(WordPairCatalog catalog) {
    this(catalog, ShowPace.NONE);
  }

  @Autowired
  UndercoverRoundType(WordPairCatalog catalog, ShowPace pace) {
    this.catalog = catalog;
    this.pace = pace;
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      UndercoverRound state, Nickname bot, BotLevel level, BotMind mind) {
    return UndercoverBot.move(state, bot, level, mind);
  }

  @Override
  public String id() {
    return "undercover";
  }

  @Override
  public String name() {
    return "Undercover";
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
  public UndercoverSettings defaultSettings() {
    return new UndercoverSettings(2, null, null, 2, 30, 45, 20);
  }

  @Override
  public Class<UndercoverSettings> settingsType() {
    return UndercoverSettings.class;
  }

  @Override
  public void checkSettings(UndercoverSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    UndercoverPack pack =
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
        new UndercoverChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new UndercoverPackChoice(pack.id(), pack.name(), pack.selectablePairs() > 0))
                .toList()));
  }

  @Override
  public Class<UndercoverRound> stateType() {
    return UndercoverRound.class;
  }

  @Override
  public UndercoverRound start(UndercoverSettings settings, RoundStart start) {
    UndercoverRound empty =
        new UndercoverRound(
            settings,
            start.teams(),
            start.seed(),
            List.of(),
            Set.of(),
            UndercoverScoring.none(),
            List.of(),
            null,
            new Over());
    if (empty.remainingPlayers().size() < MIN_PLAYERS_TO_START) {
      return empty;
    }
    List<WordPair> pairs =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.pairs(), Set.of());
    pairs.forEach(pair -> catalog.markAsked(pair.id()));
    UndercoverRound withPairs =
        new UndercoverRound(
            settings,
            start.teams(),
            start.seed(),
            pairs,
            Set.of(),
            UndercoverScoring.none(),
            List.of(),
            null,
            new Over());
    return pairs.isEmpty() ? withPairs : passStarting(withPairs, 0, start.at());
  }

  private static UndercoverRound passStarting(UndercoverRound round, int number, Instant at) {
    Nickname spyBefore = round.spies().isEmpty() ? null : round.spies().getLast();
    Nickname spy = SpyDraw.spyOf(round.seed(), number, round.remainingPlayers(), spyBefore);
    List<Nickname> order = ClueOrder.of(round.teams(), number, round.removed());
    return round.startingPass(
        Pass.of(number, round.pairs().get(number), spy, order),
        new Reading(new TimeLimit(at, at.plus(TIME_TO_READ))));
  }

  @Override
  public RoundStep<UndercoverRound> handle(UndercoverRound state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER && state.phase() instanceof Clue clue ->
          clueGiven(state, clue, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.SUGGEST && state.phase() instanceof Voting ->
          voted(state, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.SUGGEST && state.phase() instanceof Guessing ->
          guessed(state, acted.input().text(), acted.at());
      case PlayerActed acted
          when acted.action() == RoundAction.ACCEPT_ANSWER && state.phase() instanceof Revealing ->
          accepted(state);
      case TimeUp timeUp when state.phase() instanceof Reading ->
          RoundStep.withoutEffects(firstClueOf(state, 0, timeUp.at()));
      case TimeUp timeUp when state.phase() instanceof Clue clue ->
          RoundStep.withoutEffects(
              nextClue(
                  state.with(
                      state
                          .currentPass()
                          .withClue(clue.round(), new GivenClue(atClue(state, clue), null))),
                  clue,
                  timeUp.at()));
      case TimeUp timeUp when state.phase() instanceof Voting -> uncovered(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Suspense -> votingOver(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Guessing ->
          guessed(state, null, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(afterReveal(state, timeUp.at()));
      case PlayerLeft left -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static Nickname atClue(UndercoverRound state, Clue clue) {
    return state.currentPass().order().get(clue.index());
  }

  private static RoundStep<UndercoverRound> clueGiven(
      UndercoverRound state, Clue clue, PlayerActed acted) {
    String text = Objects.requireNonNull(acted.input().text());
    UndercoverRound withClue =
        state.with(state.currentPass().withClue(clue.round(), new GivenClue(acted.player(), text)));
    return new RoundStep<>(
        nextClue(withClue, clue, acted.at()),
        List.of(new ForEveryone(new UndercoverClueGiven(acted.player().value(), text))));
  }

  /** The first player still in the round from {@code from} on, in the order of the pass. */
  private static Optional<Integer> nextIndex(UndercoverRound state, int from) {
    List<Nickname> order = state.currentPass().order();
    for (int index = from; index < order.size(); index++) {
      if (state.takesPart(order.get(index))) {
        return Optional.of(index);
      }
    }
    return Optional.empty();
  }

  private static UndercoverRound firstClueOf(UndercoverRound state, int round, Instant at) {
    if (round >= state.settings().clueRounds()) {
      return votingFrom(state, at);
    }
    return nextIndex(state, 0)
        .map(index -> state.in(clueFrom(state, round, index, at)))
        .orElseGet(() -> votingFrom(state, at));
  }

  private static UndercoverRound nextClue(UndercoverRound state, Clue clue, Instant at) {
    return nextIndex(state, clue.index() + 1)
        .map(index -> state.in(clueFrom(state, clue.round(), index, at)))
        .orElseGet(() -> firstClueOf(state, clue.round() + 1, at));
  }

  private static Clue clueFrom(UndercoverRound state, int round, int index, Instant at) {
    return new Clue(
        round, index, new TimeLimit(at, at.plusSeconds(state.settings().secondsPerClue())));
  }

  private static UndercoverRound votingFrom(UndercoverRound state, Instant at) {
    return state.in(
        new Voting(new TimeLimit(at, at.plusSeconds(state.settings().secondsToVote()))));
  }

  private RoundStep<UndercoverRound> voted(UndercoverRound state, PlayerActed acted) {
    Nickname suspect =
        state.playerNumbered(Objects.requireNonNull(acted.input().choice())).orElseThrow();
    UndercoverRound withVote =
        state.with(state.currentPass().withVote(new Vote(acted.player(), suspect)));
    RoundEffect votedEffect = new ForEveryone(new UndercoverVoted(acted.player().value()));
    if (!withVote.everyoneVoted()) {
      return new RoundStep<>(withVote, List.of(votedEffect));
    }
    RoundStep<UndercoverRound> over = uncovered(withVote, acted.at());
    return new RoundStep<>(
        over.state(), Stream.concat(Stream.of(votedEffect), over.effects().stream()).toList());
  }

  /** Uncovers the votes one by one before it shows whether they hit the spy, if there are any. */
  private RoundStep<UndercoverRound> uncovered(UndercoverRound state, Instant at) {
    Duration suspense = pace.suspenseFor(state.validVotes().size());
    return suspense.isPositive()
        ? RoundStep.withoutEffects(state.in(new Suspense(new TimeLimit(at, at.plus(suspense)))))
        : votingOver(state, at);
  }

  private static RoundStep<UndercoverRound> votingOver(UndercoverRound state, Instant at) {
    Pass pass = state.currentPass().withVotes(state.validVotes());
    if (!VoteCount.unmasks(pass.votes(), pass.spy())) {
      return revealed(state.with(pass), at, false);
    }
    return new RoundStep<>(
        state.with(pass.unmasking()).in(new Guessing(new TimeLimit(at, at.plus(TIME_TO_GUESS)))),
        List.of(new ForEveryone(new UndercoverUnmasked(pass.spy().value()))));
  }

  private static RoundStep<UndercoverRound> guessed(
      UndercoverRound state, @Nullable String text, Instant at) {
    Pass pass = state.currentPass();
    Guess guess =
        new Guess(text, text != null && GuessCheck.isRight(text, pass.pair().civilian()), false);
    return revealed(state.with(pass.withGuess(guess)), at, false);
  }

  private static RoundStep<UndercoverRound> revealed(
      UndercoverRound state, Instant at, boolean withoutPoints) {
    Pass pass = state.currentPass();
    Map<Team, Integer> points = withoutPoints ? UndercoverScoring.none() : pointsOf(state, pass);
    Pass done = pass.revealed(withoutPoints, points);
    return new RoundStep<>(
        state
            .with(done)
            .scoring(points)
            .in(new Revealing(new TimeLimit(at, at.plus(TIME_TO_REVEAL)))),
        List.of(
            new ForEveryone(
                new UndercoverRevealed(
                    pass.spy().value(),
                    state.teamOf(pass.spy()),
                    pass.unmasked(),
                    pass.guess() != null && pass.guess().counts(),
                    points))));
  }

  private static Map<Team, Integer> pointsOf(UndercoverRound state, Pass pass) {
    return UndercoverScoring.pointsOf(
        pass.spy(),
        state.remainingTeams(),
        state.validVotes(),
        pass.spyWins(),
        state.settings().points());
  }

  private static RoundStep<UndercoverRound> accepted(UndercoverRound state) {
    Pass pass = state.currentPass();
    Map<Team, Integer> before = Objects.requireNonNull(pass.points());
    Pass withAccepted = pass.withGuess(Objects.requireNonNull(pass.guess()).acceptedGuess());
    Map<Team, Integer> after = pointsOf(state, withAccepted);
    Map<Team, Integer> difference =
        Map.of(
            Team.RED, after.get(Team.RED) - before.get(Team.RED),
            Team.BLUE, after.get(Team.BLUE) - before.get(Team.BLUE));
    return new RoundStep<>(
        state.with(withAccepted.revealed(false, after)).scoring(difference),
        List.of(new ForEveryone(new UndercoverGuessAccepted(pass.spy().value(), after))));
  }

  private static UndercoverRound afterReveal(UndercoverRound state, Instant at) {
    if (state.onLastPass() || state.remainingPlayers().size() < MIN_PLAYERS_TO_GO_ON) {
      return state.in(new Over());
    }
    return passStarting(state, state.currentPass().number() + 1, at);
  }

  private RoundStep<UndercoverRound> left(UndercoverRound state, PlayerLeft left) {
    UndercoverRound without = state.without(left.player());
    if (without.pass() == null) {
      return RoundStep.withoutEffects(without);
    }
    return switch (without.phase()) {
      case Revealing revealing -> RoundStep.withoutEffects(without);
      case Over over -> RoundStep.withoutEffects(without);
      case Reading reading -> leftDuringPass(without, left);
      case Clue clue -> leftDuringPass(without, left);
      case Voting voting -> leftDuringPass(without, left);
      case Suspense suspense -> leftDuringPass(without, left);
      case Guessing guessing -> leftDuringPass(without, left);
    };
  }

  private RoundStep<UndercoverRound> leftDuringPass(UndercoverRound state, PlayerLeft left) {
    Pass pass = state.currentPass();
    UndercoverRound cleaned = state.with(pass.withVotes(state.validVotes()));
    if (pass.spy().equals(left.player())
        || cleaned.remainingPlayers().size() < MIN_PLAYERS_TO_GO_ON) {
      return revealed(cleaned, left.at(), true);
    }
    return switch (cleaned.phase()) {
      case Clue clue when atClue(cleaned, clue).equals(left.player()) ->
          RoundStep.withoutEffects(nextClue(cleaned, clue, left.at()));
      case Voting voting when cleaned.everyoneVoted() -> uncovered(cleaned, left.at());
      default -> RoundStep.withoutEffects(cleaned);
    };
  }

  @Override
  public boolean allows(UndercoverRound state, Nickname player, RoundAction action) {
    if (!state.takesPart(player) && action != RoundAction.ACCEPT_ANSWER) {
      return false;
    }
    return switch (action) {
      case ANSWER -> state.phase() instanceof Clue && player.equals(state.atClue());
      case SUGGEST ->
          switch (state.phase()) {
            case Voting voting ->
                state.validVotes().stream().noneMatch(vote -> vote.voter().equals(player));
            case Guessing guessing -> player.equals(state.currentPass().spy());
            default -> false;
          };
      case ACCEPT_ANSWER -> canBeAccepted(state);
      case BUZZ, DRAW -> false;
    };
  }

  private static boolean canBeAccepted(UndercoverRound state) {
    if (!(state.phase() instanceof Revealing) || state.pass() == null) {
      return false;
    }
    Pass pass = state.pass();
    Guess guess = pass.guess();
    return pass.unmasked()
        && !pass.withoutPoints()
        && guess != null
        && guess.text() != null
        && !guess.right()
        && !guess.accepted();
  }

  @Override
  public void checkInput(
      UndercoverRound state, Nickname player, RoundAction action, RoundInput input) {
    switch (state.phase()) {
      case Clue clue when action == RoundAction.ANSWER -> checkClue(state, player, input);
      case Voting voting when action == RoundAction.SUGGEST -> checkVote(state, player, input);
      case Guessing guessing when action == RoundAction.SUGGEST -> checkGuess(input);
      default -> {}
    }
  }

  private static void checkClue(UndercoverRound state, Nickname player, RoundInput input) {
    String text = input.text();
    if (text == null) {
      throw new RejectionException("Bitte gib einen Hinweis ein.");
    }
    if (text.length() > MAX_CLUE_LENGTH) {
      throw new RejectionException("Der Hinweis ist zu lang.");
    }
    if (UndercoverWordText.contains(text, state.currentPass().wordOf(player))) {
      throw new RejectionException("Der Hinweis darf dein Wort nicht enthalten.");
    }
  }

  private static void checkVote(UndercoverRound state, Nickname player, RoundInput input) {
    Integer choice = input.choice();
    Optional<Nickname> suspect =
        choice == null ? Optional.empty() : state.playerNumbered(choice).filter(state::takesPart);
    if (suspect.isEmpty()) {
      throw new RejectionException("Diesen Spieler gibt es nicht.");
    }
    if (suspect.get().equals(player)) {
      throw new RejectionException("Du kannst nicht für dich selbst stimmen.");
    }
  }

  private static void checkGuess(RoundInput input) {
    String text = input.text();
    if (text == null || text.isBlank()) {
      throw new RejectionException("Bitte gib ein Wort ein.");
    }
    if (text.length() > MAX_GUESS_LENGTH) {
      throw new RejectionException("Der Tipp ist zu lang.");
    }
  }

  @Override
  public UndercoverView viewFor(UndercoverRound state, Viewer viewer) {
    return UndercoverView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(UndercoverRound state) {
    return state.phase().limit();
  }

  @Override
  public Optional<Instant> resultEndsAt(UndercoverRound state) {
    return state.phase() instanceof UndercoverPhase.Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(UndercoverRound state, Nickname player) {
    Pass pass = state.pass();
    return pass == null
        ? List.of()
        : List.of(
            new CatalogEntry(
                pass.pair().id(), pass.pair().civilian() + " / " + pass.pair().undercover()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(UndercoverRound state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

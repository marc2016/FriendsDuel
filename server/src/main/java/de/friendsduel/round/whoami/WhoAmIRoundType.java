package de.friendsduel.round.whoami;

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
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.whoami.WhoAmIChoices.WhoAmIChoicePack;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIAnswered;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIAsked;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIGuessed;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIMissed;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIRevealed;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIVoted;
import de.friendsduel.round.whoami.WhoAmIPhase.Asking;
import de.friendsduel.round.whoami.WhoAmIPhase.Over;
import de.friendsduel.round.whoami.WhoAmIPhase.Revealing;
import de.friendsduel.round.whoami.WhoAmIPhase.Voting;
import de.friendsduel.whoami.WhoAmICatalog;
import de.friendsduel.whoami.WhoAmIPack;
import de.friendsduel.whoami.WhoAmITerm;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class WhoAmIRoundType implements RoundType<WhoAmISettings, WhoAmI> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Jeder hat einen geheimen Begriff, den alle außer ihm kennen, und errät ihn mit Ja-Nein-Fragen. Je weniger Fragen du brauchst, desto mehr Punkte.",
          List.of(
              "Jeder bekommt einen geheimen Begriff, den nur die anderen sehen.",
              "Reihum stellst du Ja-Nein-Fragen, und die anderen antworten.",
              "Je weniger Fragen du bis zum Treffer brauchst, desto mehr Punkte."),
          Lineup.IN_TURN,
          15);

  private static final Duration REVEAL = Duration.ofSeconds(15);
  private static final int SPOKEN_QUESTION = 1;
  static final int GUESS = 2;
  private static final int MAX_QUESTION_LENGTH = 120;
  private static final int MAX_GUESS_LENGTH = 60;
  private static final String NOT_ALLOWED = "Das ist gerade nicht erlaubt.";

  private final WhoAmICatalog catalog;

  WhoAmIRoundType(WhoAmICatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "whoAmI";
  }

  @Override
  public String name() {
    return "Wer bin ich?";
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
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public WhoAmISettings defaultSettings() {
    return new WhoAmISettings(null, null, 5, 60, 20, 15, 5, 3);
  }

  @Override
  public Class<WhoAmISettings> settingsType() {
    return WhoAmISettings.class;
  }

  @Override
  public void checkSettings(WhoAmISettings settings) {
    if (settings.pack() == null) {
      return;
    }
    WhoAmIPack pack =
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
        new WhoAmIChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new WhoAmIChoicePack(pack.id(), pack.name(), pack.selectableTerms() > 0))
                .toList()));
  }

  @Override
  public Class<WhoAmI> stateType() {
    return WhoAmI.class;
  }

  @Override
  public WhoAmI start(WhoAmISettings settings, RoundStart start) {
    List<Nickname> order = TurnOrder.of(start.teams());
    if (order.size() < 2) {
      return WhoAmI.overWithoutPlayers(settings, start.at());
    }
    List<WhoAmITerm> terms =
        catalog.pick(Optional.ofNullable(settings.pack()), order.size(), Set.of());
    if (terms.size() < order.size()) {
      return WhoAmI.overWithoutPlayers(settings, start.at());
    }
    terms.forEach(term -> catalog.markPlayed(term.id()));
    List<WhoAmIPlayer> players =
        IntStream.range(0, order.size())
            .mapToObj(place ->
                WhoAmIPlayer.holding(
                    order.get(place), teamOf(start.teams(), order.get(place)), terms.get(place)))
            .toList();
    return new WhoAmI(
        settings,
        players,
        new Asking(
            order.getFirst(),
            new TimeLimit(start.at(), start.at().plusSeconds(settings.secondsPerTurn()))),
        start.at().plus(Duration.ofMinutes(settings.maxMinutes())),
        null,
        Set.of());
  }

  private static Team teamOf(Map<Team, List<Nickname>> teams, Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst()
        .orElseThrow();
  }

  @Override
  public RoundStep<WhoAmI> handle(WhoAmI state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER
              && state.phase() instanceof Asking
              && isGuess(state, acted.player(), acted.input()) ->
          guessed(state, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER && state.phase() instanceof Asking ->
          asked(state, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.SUGGEST && state.phase() instanceof Voting voting ->
          voted(state, voting, acted);
      case TimeUp timeUp when state.phase() instanceof Asking asking ->
          timedOut(state, asking.player(), timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Voting voting ->
          evaluated(state, voting, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(state.in(new Over()));
      case WakeUp wakeUp when state.phase() instanceof Asking -> revealed(state, wakeUp.at());
      case WakeUp wakeUp when state.phase() instanceof Voting voting ->
          revealed(discarded(state, voting), wakeUp.at());
      case PlayerLeft left -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<WhoAmI> left(WhoAmI state, PlayerLeft left) {
    Nickname player = left.player();
    WhoAmI without = state.without(player);
    return switch (state.phase()) {
      case Asking asking when asking.player().equals(player) ->
          nextTurn(without, player, left.at());
      case Asking asking -> revealedIfTooFewRemain(without, left.at());
      case Voting voting when voting.player().equals(player) ->
          nextTurn(discarded(without, voting), player, left.at());
      case Voting voting when without.remaining() < 2 ->
          revealed(discarded(without, voting), left.at());
      case Voting voting -> evaluatedOnceComplete(without, voting.without(player), left.at());
      case Revealing revealing -> RoundStep.withoutEffects(without);
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<WhoAmI> timedOut(WhoAmI state, Nickname player, Instant at) {
    WhoAmIEntry entry = new WhoAmIEntry(WhoAmIKind.TIME_UP, null, null, null, null);
    return nextTurn(state.missedBy(player, entry), player, at);
  }

  private static boolean isGuess(WhoAmI state, Nickname player, RoundInput input) {
    return Objects.equals(input.choice(), GUESS)
        || input.choice() == null && state.questionsLeft(player) == 0;
  }

  private static RoundStep<WhoAmI> guessed(WhoAmI state, PlayerActed acted) {
    String guess = Objects.requireNonNull(acted.input().text());
    if (GuessMatcher.matches(guess, state.player(acted.player()).accepted())) {
      return rightGuess(
          state,
          acted.player(),
          new WhoAmIEntry(WhoAmIKind.GUESS, guess, null, null, true),
          acted.at());
    }
    return voteOn(state, acted, WhoAmIKind.GUESS, guess);
  }

  private static RoundStep<WhoAmI> rightGuess(
      WhoAmI state, Nickname guesser, WhoAmIEntry entry, Instant at) {
    WhoAmIPlayer player = state.player(guesser);
    int points = WhoAmIScoring.pointsFor(state.settings(), player.questionsUsed());
    WhoAmI noted =
        state.noting(guesser, entry).withPlayer(guesser, right -> right.guessing(points));
    return after(
        new WhoAmIGuessed(guesser.value(), player.term(), points), nextTurn(noted, guesser, at));
  }

  private static RoundStep<WhoAmI> voted(WhoAmI state, Voting voting, PlayerActed acted) {
    Voting withVote =
        voting.with(
            acted.player(), WhoAmIVote.values()[Objects.requireNonNull(acted.input().choice())]);
    return after(
        new WhoAmIVoted(acted.player().value()),
        evaluatedOnceComplete(state, withVote, acted.at()));
  }

  private static RoundStep<WhoAmI> evaluatedOnceComplete(WhoAmI state, Voting voting, Instant at) {
    return state.everyoneVoted(voting)
        ? evaluated(state, voting, at)
        : RoundStep.withoutEffects(state.in(voting));
  }

  private static RoundStep<WhoAmI> evaluated(WhoAmI state, Voting voting, Instant at) {
    VoteTally tally = VoteTally.of(voting.votes().values());
    if (voting.kind() == WhoAmIKind.GUESS) {
      boolean right = tally.answer() == WhoAmIAnswer.YES;
      WhoAmIEntry entry =
          new WhoAmIEntry(voting.kind(), voting.text(), tally.answer(), tally.counts(), right);
      return right
          ? rightGuess(state, voting.player(), entry, at)
          : wrongGuess(state, voting.player(), entry, at);
    }
    WhoAmI noted =
        state.noting(
            voting.player(),
            new WhoAmIEntry(voting.kind(), voting.text(), tally.answer(), tally.counts(), null));
    return after(
        new WhoAmIAnswered(voting.player().value(), tally.answer()),
        nextTurn(noted, voting.player(), at));
  }

  private static RoundStep<WhoAmI> wrongGuess(
      WhoAmI state, Nickname guesser, WhoAmIEntry entry, Instant at) {
    boolean lastGuess = state.questionsLeft(guesser) == 0;
    return after(
        new WhoAmIMissed(guesser.value(), Objects.requireNonNull(entry.text()), lastGuess),
        nextTurn(state.missedBy(guesser, entry), guesser, at));
  }

  private static RoundStep<WhoAmI> nextTurn(WhoAmI state, Nickname current, Instant at) {
    if (state.remaining() < 2) {
      return revealed(state, at);
    }
    return TurnOrder.next(state.turnOrder(), current, state::isOpen)
        .map(next ->
            RoundStep.withoutEffects(
                state.in(
                    new Asking(
                        next,
                        new TimeLimit(at, at.plusSeconds(state.settings().secondsPerTurn()))))))
        .orElseGet(() -> revealed(state, at));
  }

  private static RoundStep<WhoAmI> revealedIfTooFewRemain(WhoAmI state, Instant at) {
    return state.remaining() < 2 ? revealed(state, at) : RoundStep.withoutEffects(state);
  }

  private static WhoAmI discarded(WhoAmI state, Voting voting) {
    return state.noting(
        voting.player(), new WhoAmIEntry(voting.kind(), voting.text(), null, null, null));
  }

  private static RoundStep<WhoAmI> revealed(WhoAmI state, Instant at) {
    return new RoundStep<>(
        state.in(new Revealing(new TimeLimit(at, at.plus(REVEAL)))),
        List.of(new ForEveryone(new WhoAmIRevealed())));
  }

  private static RoundStep<WhoAmI> after(Record effect, RoundStep<WhoAmI> step) {
    return new RoundStep<>(
        step.state(),
        Stream.concat(Stream.of(new ForEveryone(effect)), step.effects().stream()).toList());
  }

  private static RoundStep<WhoAmI> asked(WhoAmI state, PlayerActed acted) {
    WhoAmIKind kind =
        Objects.equals(acted.input().choice(), SPOKEN_QUESTION)
            ? WhoAmIKind.SPOKEN_QUESTION
            : WhoAmIKind.TYPED_QUESTION;
    RoundStep<WhoAmI> voting = voteOn(state, acted, kind, acted.input().text());
    return new RoundStep<>(
        voting.state().withPlayer(acted.player(), WhoAmIPlayer::usingAQuestion), voting.effects());
  }

  private static RoundStep<WhoAmI> voteOn(
      WhoAmI state, PlayerActed acted, WhoAmIKind kind, @Nullable String text) {
    Voting voting =
        new Voting(
            acted.player(),
            kind,
            text,
            Map.of(),
            new TimeLimit(acted.at(), acted.at().plusSeconds(state.settings().secondsToVote())));
    return new RoundStep<>(
        state.in(voting),
        List.of(new ForEveryone(new WhoAmIAsked(acted.player().value(), kind, text))));
  }

  @Override
  public boolean allows(WhoAmI state, Nickname player, RoundAction action) {
    return switch (action) {
      case ANSWER -> state.phase() instanceof Asking asking && asking.player().equals(player);
      case SUGGEST ->
          state.phase() instanceof Voting voting
              && state.participates(player)
              && !voting.player().equals(player)
              && !voting.votes().containsKey(player.value());
      case BUZZ, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(WhoAmI state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.SUGGEST) {
      checkVote(input.choice());
      return;
    }
    if (!isKnownAnswer(input)) {
      throw new RejectionException(NOT_ALLOWED);
    }
    if (isGuess(state, player, input)) {
      checkGuess(input.text());
    } else {
      checkQuestion(state, player, input);
    }
  }

  private static boolean isKnownAnswer(RoundInput input) {
    Integer choice = input.choice();
    return choice == null ? input.text() != null : choice == SPOKEN_QUESTION || choice == GUESS;
  }

  private static void checkVote(@Nullable Integer choice) {
    if (choice == null || choice < 0 || choice >= WhoAmIVote.values().length) {
      throw new RejectionException(NOT_ALLOWED);
    }
  }

  private static void checkGuess(@Nullable String guess) {
    if (guess == null) {
      throw new RejectionException("Bitte gib einen Tipp ein.");
    }
    if (guess.length() > MAX_GUESS_LENGTH) {
      throw new RejectionException("Der Tipp ist zu lang.");
    }
  }

  private static void checkQuestion(WhoAmI state, Nickname player, RoundInput input) {
    String question = input.text();
    if (question != null && question.length() > MAX_QUESTION_LENGTH) {
      throw new RejectionException("Die Frage ist zu lang.");
    }
    if (Objects.equals(input.choice(), SPOKEN_QUESTION) && state.questionsLeft(player) == 0) {
      throw new RejectionException("Du hast keine Frage mehr, gib einen Tipp ab.");
    }
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      WhoAmI state, Nickname bot, BotLevel level, BotMind mind) {
    return WhoAmIBot.move(state, bot, level, mind);
  }

  @Override
  public WhoAmIView viewFor(WhoAmI state, Viewer viewer) {
    return WhoAmIView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(WhoAmI state) {
    return switch (state.phase()) {
      case Asking asking -> Optional.of(asking.timeLimit());
      case Voting voting -> Optional.of(voting.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(WhoAmI state) {
    return state.phase() instanceof Asking || state.phase() instanceof Voting
        ? Optional.of(state.deadline())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(WhoAmI state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(WhoAmI state, Nickname player) {
    return state.players().stream()
        .filter(holder -> holder.termId() != null)
        .map(holder ->
            new CatalogEntry(
                Objects.requireNonNull(holder.termId()),
                holder.nickname().value() + ": " + holder.term()))
        .toList();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(WhoAmI state) {
    return state.phase() instanceof Over ? Optional.of(state.teamPoints()) : Optional.empty();
  }
}

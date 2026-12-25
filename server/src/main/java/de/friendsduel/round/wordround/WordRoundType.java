package de.friendsduel.round.wordround;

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
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.wordround.WordPhase.Checking;
import de.friendsduel.round.wordround.WordPhase.Over;
import de.friendsduel.round.wordround.WordPhase.Showing;
import de.friendsduel.round.wordround.WordPhase.Writing;
import de.friendsduel.round.wordround.WordRoundChoices.WordRoundPack;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundChallenged;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundDecided;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundFilled;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundRevealed;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundScored;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundStopped;
import de.friendsduel.words.WordCatalog;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordEntry;
import de.friendsduel.words.WordPack;
import de.friendsduel.words.WordText;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class WordRoundType implements RoundType<WordRoundSettings, WordRound> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Buchstabe wird gezogen, und zu jeder Kategorie muss ein passendes Wort her, gegen die Uhr. Wer als Einziger etwas findet, holt die meisten Punkte.",
          List.of(
              "Ein Buchstabe wird gezogen.",
              "Zu jeder Kategorie schreibst du ein Wort mit diesem Buchstaben.",
              "Wer als Einziger ein Wort findet, holt die meisten Punkte."),
          Lineup.EVERYONE,
          5);

  private static final int MAX_WORD_LENGTH = 40;
  private static final Duration SHOWING = Duration.ofSeconds(8);
  private static final String STOPP = "stopp";
  private static final String YES = "ja";
  private static final String NO = "nein";
  static final String DONE = "fertig";
  private static final String NOT_ALLOWED = "Das ist gerade nicht erlaubt.";
  private static final String KLASSIKER = "klassiker";
  private static final Set<String> CLASSICS = Set.of("slf-kl-stadt", "slf-kl-land", "slf-kl-fluss");

  private final WordCatalog catalog;

  WordRoundType(WordCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      WordRound state, Nickname bot, BotLevel level, BotMind mind) {
    return WordRoundBot.move(state, bot, level, mind);
  }

  @Override
  public String id() {
    return "wordRound";
  }

  @Override
  public String name() {
    return "Stadt, Land, Fluss";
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
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public WordRoundSettings defaultSettings() {
    return new WordRoundSettings(3, 5, null, null, 90, 40);
  }

  @Override
  public Class<WordRoundSettings> settingsType() {
    return WordRoundSettings.class;
  }

  @Override
  public void checkSettings(WordRoundSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    WordPack pack =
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
        new WordRoundChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new WordRoundPack(pack.id(), pack.name(), pack.selectableCategories() > 0))
                .toList()));
  }

  @Override
  public Class<WordRound> stateType() {
    return WordRound.class;
  }

  @Override
  public WordRound start(WordRoundSettings settings, RoundStart start) {
    List<WordCategory> categories = picked(settings);
    categories.forEach(category -> catalog.markPlayed(category.id()));
    List<String> letters = LetterDraw.drawn(categories, settings.turns(), start.seed());
    WordPhase phase =
        categories.isEmpty() || letters.isEmpty() ? new Over() : writingFrom(start.at(), settings);
    return new WordRound(
        settings,
        start.teams(),
        categories,
        letters,
        0,
        phase,
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  private static Writing writingFrom(Instant at, WordRoundSettings settings) {
    return new Writing(new TimeLimit(at, at.plusSeconds(settings.secondsToWrite())), null);
  }

  private List<WordCategory> picked(WordRoundSettings settings) {
    if (!KLASSIKER.equals(settings.pack())) {
      return catalog.pick(Optional.ofNullable(settings.pack()), settings.categories(), Set.of());
    }
    return catalog.pick(Optional.of(KLASSIKER), Integer.MAX_VALUE, Set.of()).stream()
        .sorted(Comparator.comparing(category -> !CLASSICS.contains(category.id())))
        .limit(settings.categories())
        .toList();
  }

  @Override
  public RoundStep<WordRound> handle(WordRound state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when state.phase() instanceof Writing writing && acted.input().choice() == null ->
          stopped(state, writing, acted);
      case PlayerActed acted when state.phase() instanceof Writing -> wrote(state, acted);
      case PlayerActed acted
          when state.phase() instanceof Checking checking && acted.input().choice() == null ->
          endingCheckingIfOver(state, checking.doneBy(acted.player()), List.of(), acted.at());
      case PlayerActed acted when state.phase() instanceof Checking checking ->
          voted(state, checking, acted);
      case TimeUp timeUp when state.phase() instanceof Writing -> revealed(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Checking checking ->
          scored(state, checking, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Showing ->
          RoundStep.withoutEffects(
              state.isLastTurn()
                  ? state.in(new Over())
                  : state.next(writingFrom(timeUp.at(), state.settings())));
      case PlayerLeft left when state.phase() instanceof Checking checking ->
          leftWhileChecking(state.without(left.player()), checking.without(left.player()), left);
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<WordRound> revealed(WordRound state, Instant at) {
    List<Written> fields =
        IntStream.range(0, state.categories().size())
            .boxed()
            .flatMap(category ->
                state.participants().stream()
                    .flatMap(player -> state.fieldOf(player, category).stream()))
            .toList();
    List<Cell> cells =
        IntStream.range(0, fields.size())
            .mapToObj(number -> cellOf(state, number, fields.get(number)))
            .toList();
    return new RoundStep<>(
        state.in(
            new Checking(
                new TimeLimit(at, at.plusSeconds(state.settings().secondsToCheck())),
                WordScoring.scored(cells),
                List.of(),
                Set.of())),
        List.of(new ForEveryone(new WordRoundRevealed(state.letter()))));
  }

  private static RoundStep<WordRound> leftWhileChecking(
      WordRound state, Checking checking, PlayerLeft left) {
    Decided decided = decided(state, checking, false);
    return endingCheckingIfOver(state, decided.checking(), decided.effects(), left.at());
  }

  private static RoundStep<WordRound> voted(WordRound state, Checking checking, PlayerActed acted) {
    int cell = Objects.requireNonNull(acted.input().choice());
    Vote vote = new Vote(acted.player(), YES.equals(acted.input().text()));
    if (checking.challengeOf(cell).isPresent()) {
      Decided decided = decided(state, checking.voting(cell, vote), false);
      return endingCheckingIfOver(state, decided.checking(), decided.effects(), acted.at());
    }
    Decided decided = decided(state, checking.challenging(cell, vote), false);
    return endingCheckingIfOver(
        state,
        decided.checking(),
        Stream.concat(
                Stream.of(new ForEveryone(new WordRoundChallenged(cell))),
                decided.effects().stream())
            .toList(),
        acted.at());
  }

  private static RoundStep<WordRound> endingCheckingIfOver(
      WordRound state, Checking checking, List<RoundEffect> effects, Instant at) {
    if (!checking.isOver(state.participants())) {
      return new RoundStep<>(state.in(checking), List.copyOf(effects));
    }
    RoundStep<WordRound> scored = scored(state, checking, at);
    return new RoundStep<>(
        scored.state(), Stream.concat(effects.stream(), scored.effects().stream()).toList());
  }

  private static RoundStep<WordRound> scored(WordRound state, Checking checking, Instant at) {
    Decided decided = decided(state, checking, true);
    Checking checked = decided.checking();
    Map<Team, Integer> turnPoints =
        WordScoring.teamPoints(checked.cells(), state.participatingTeams());
    return new RoundStep<>(
        state
            .scoring(turnPoints)
            .in(
                new Showing(
                    new TimeLimit(at, at.plus(SHOWING)),
                    checked.cells(),
                    checked.challenges(),
                    turnPoints)),
        Stream.concat(
                decided.effects().stream(),
                Stream.of(new ForEveryone(new WordRoundScored(turnPoints))))
            .toList());
  }

  private record Decided(Checking checking, List<RoundEffect> effects) {}

  private static Decided decided(WordRound state, Checking checking, boolean timeIsUp) {
    List<RoundEffect> effects = new ArrayList<>();
    List<Cell> cells = new ArrayList<>();
    for (Cell cell : checking.cells()) {
      Optional<CheckStatus> outcome =
          cell.status() == CheckStatus.CHALLENGED
              ? ChallengeVote.outcome(
                  checking.challengeOf(cell.number()).orElseThrow().votes(),
                  state.votersOn(cell),
                  timeIsUp)
              : Optional.empty();
      outcome.ifPresent(decision ->
          effects.add(
              new ForEveryone(
                  new WordRoundDecided(
                      cell.number(), cell.player().value(), decision == CheckStatus.ACCEPTED))));
      cells.add(outcome.map(cell::checked).orElse(cell));
    }
    return new Decided(checking.withCells(WordScoring.scored(cells)), List.copyOf(effects));
  }

  private static Cell cellOf(WordRound state, int number, Written field) {
    List<WordEntry> listed = state.listedFor(field.category());
    CheckStatus status =
        WordMatcher.entryOf(field.text(), listed).isPresent()
            ? CheckStatus.LISTED
            : CheckStatus.UNKNOWN;
    return new Cell(
        number,
        field.player(),
        field.category(),
        field.text(),
        WordMatcher.groupOf(field.text(), listed),
        status,
        0);
  }

  private static RoundStep<WordRound> stopped(WordRound state, Writing writing, PlayerActed acted) {
    return new RoundStep<>(
        state.in(writing.stoppedBy(acted.player(), acted.at())),
        List.of(new ForEveryone(new WordRoundStopped(acted.player().value()))));
  }

  private static RoundStep<WordRound> wrote(WordRound state, PlayerActed acted) {
    RoundInput input = acted.input();
    WordRound withField =
        state.with(
            new Written(
                acted.player(),
                Objects.requireNonNull(input.choice()),
                Objects.requireNonNull(input.text())));
    return new RoundStep<>(
        withField,
        List.of(
            new ForEveryone(
                new WordRoundFilled(acted.player().value(), withField.filledBy(acted.player())))));
  }

  @Override
  public boolean allows(WordRound state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && (state.phase() instanceof Writing || state.phase() instanceof Checking)
        && state.participates(player);
  }

  @Override
  public void checkInput(WordRound state, Nickname player, RoundAction action, RoundInput input) {
    String text = input.text();
    if (text == null) {
      throw new RejectionException(NOT_ALLOWED);
    }
    switch (state.phase()) {
      case Writing writing -> rejectInvalidWriting(state, player, text, input.choice());
      case Checking checking -> rejectInvalidVote(checking, player, text, input.choice());
      case Showing showing -> throw new RejectionException(NOT_ALLOWED);
      case Over over -> throw new RejectionException(NOT_ALLOWED);
    }
  }

  private static void rejectInvalidWriting(
      WordRound state, Nickname player, String text, @Nullable Integer category) {
    if (category != null) {
      rejectInvalidWord(state, text, category);
    } else if (STOPP.equals(text)) {
      rejectInvalidStopp(state, player);
    } else {
      throw new RejectionException(NOT_ALLOWED);
    }
  }

  private static void rejectInvalidVote(
      Checking checking, Nickname player, String text, @Nullable Integer cell) {
    if (cell == null && DONE.equals(text)) {
      return;
    }
    if (cell == null || !(YES.equals(text) || NO.equals(text))) {
      throw new RejectionException(NOT_ALLOWED);
    }
    Cell voted =
        checking
            .cellNumbered(cell)
            .orElseThrow(() -> new RejectionException("Dieses Feld gibt es nicht."));
    if (voted.player().equals(player)) {
      throw new RejectionException("Über deine eigene Antwort stimmst du nicht ab.");
    }
    if (voted.status() == CheckStatus.LISTED) {
      throw new RejectionException("Dieses Wort steht in der Wortliste.");
    }
    boolean challenging = voted.status() == CheckStatus.UNKNOWN && NO.equals(text);
    boolean voting =
        voted.status() == CheckStatus.CHALLENGED
            && !checking.challengeOf(voted.number()).orElseThrow().hasVoteOf(player);
    if (!challenging && !voting) {
      throw new RejectionException("Das geht bei diesem Feld nicht.");
    }
  }

  private static void rejectInvalidStopp(WordRound state, Nickname player) {
    if (state.phase() instanceof Writing writing && writing.stoppedBy() != null) {
      throw new RejectionException("Es wurde schon Stopp gedrückt.");
    }
    if (state.filledBy(player) < state.categories().size()) {
      throw new RejectionException("Fülle erst alle Felder aus.");
    }
  }

  private static void rejectInvalidWord(WordRound state, String text, int category) {
    if (category < 0 || category >= state.categories().size()) {
      throw new RejectionException("Diese Kategorie gibt es nicht.");
    }
    if (text.length() > MAX_WORD_LENGTH) {
      throw new RejectionException("Die Antwort ist zu lang.");
    }
    if (!WordText.normalized(text).startsWith(state.letter().toLowerCase(Locale.GERMAN))) {
      throw new RejectionException("Das Wort muss mit %s beginnen.".formatted(state.letter()));
    }
  }

  @Override
  public WordRoundView viewFor(WordRound state, Viewer viewer) {
    return WordRoundView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(WordRound state) {
    return switch (state.phase()) {
      case Writing writing -> Optional.of(writing.timeLimit());
      case Checking checking -> Optional.of(checking.timeLimit());
      case Showing showing -> Optional.of(showing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> questionStartsAt(WordRound state) {
    return state.phase() instanceof Writing writing
        ? Optional.of(writing.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(WordRound state) {
    return state.phase() instanceof Showing showing
        ? Optional.of(showing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(WordRound state, Nickname player) {
    if (state.letters().isEmpty()) {
      return List.of();
    }
    return state.categories().stream()
        .map(
            category -> new CatalogEntry(category.id(), category.name() + " mit " + state.letter()))
        .toList();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(WordRound state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

package de.friendsduel.round.taboo;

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
import de.friendsduel.round.taboo.TabooChoices.TabooChoicePack;
import de.friendsduel.round.taboo.TabooEffect.TabooCardDone;
import de.friendsduel.round.taboo.TabooEffect.TabooHinted;
import de.friendsduel.round.taboo.TabooEffect.TabooMissed;
import de.friendsduel.round.taboo.TabooEffect.TabooTurnOver;
import de.friendsduel.round.taboo.TabooEffect.TabooTurnStarted;
import de.friendsduel.round.taboo.TabooPhase.Closing;
import de.friendsduel.round.taboo.TabooPhase.Explaining;
import de.friendsduel.round.taboo.TabooPhase.Over;
import de.friendsduel.round.taboo.TabooPhase.Ready;
import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import de.friendsduel.taboo.TabooCatalog;
import de.friendsduel.taboo.TabooPack;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class TabooRoundType implements RoundType<TabooSettings, Taboo> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Einer erklärt seinem Team einen Begriff, ohne die verbotenen Wörter zu sagen. Die Wächter des anderen Teams buzzern bei jedem Verstoß. Jeder erratene Begriff bringt Punkte.",
          List.of(
              "Einer erklärt seinem Team einen Begriff.",
              "Die Wörter auf der Karte und Teile des Begriffs sind dabei verboten.",
              "Das andere Team passt auf und buzzert bei jedem Verstoß."),
          Lineup.TEAM_VS_TEAM,
          15);

  static final int GO = 0;
  static final int RIGHT = 1;
  static final int SKIP = 2;
  private static final Duration READY = Duration.ofSeconds(20);
  private static final Duration CLOSING = Duration.ofSeconds(8);
  private static final Duration BUZZER_LOCK = Duration.ofSeconds(2);
  static final int MAX_HINT_LENGTH = 100;
  static final int MAX_GUESS_LENGTH = 60;
  private static final String NOT_ALLOWED = "Das ist gerade nicht erlaubt.";

  private final TabooCatalog catalog;

  TabooRoundType(TabooCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "taboo";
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
    return "Tabu";
  }

  @Override
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public String notOfferedReason() {
    return "Im Katalog ist keine Tabu-Karte auswählbar.";
  }

  @Override
  public TabooSettings defaultSettings() {
    return new TabooSettings(2, 60, 5, TabooExplaining.SPOKEN, null, null);
  }

  @Override
  public Class<TabooSettings> settingsType() {
    return TabooSettings.class;
  }

  @Override
  public void checkSettings(TabooSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    TabooPack pack =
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
        new TabooChoices(
            catalog.allPacks().stream()
                .map(
                    pack -> new TabooChoicePack(pack.id(), pack.name(), pack.selectableCards() > 0))
                .toList()));
  }

  @Override
  public Class<Taboo> stateType() {
    return Taboo.class;
  }

  @Override
  public Taboo start(TabooSettings settings, RoundStart start) {
    Team startingTeam = TurnPlan.startingTeam(start.teams(), start.seed());
    List<TabooTurn> turns =
        TurnPlan.from(0, start.teams(), startingTeam, settings.turnsPerTeam(), Set.of());
    if (turns.isEmpty()) {
      return Taboo.over(settings, start.teams(), startingTeam);
    }
    List<TabooCard> deck =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.deckSize(), Set.of());
    if (deck.isEmpty()) {
      return Taboo.over(settings, start.teams(), startingTeam);
    }
    return new Taboo(
        settings,
        start.teams(),
        startingTeam,
        deck,
        0,
        turns,
        0,
        new Ready(new TimeLimit(start.at(), start.at().plus(READY))),
        List.of(),
        List.of(),
        0,
        null,
        Taboo.noPoints(),
        Set.of(),
        null);
  }

  @Override
  public RoundStep<Taboo> handle(Taboo state, RoundEvent event) {
    RoundStep<Taboo> step = stepOf(state, event);
    // The deck holds more cards than a round can show, so only those shown count as played.
    state
        .deck()
        .subList(state.nextCard(), step.state().nextCard())
        .forEach(card -> catalog.markDrawn(card.id()));
    return step;
  }

  private static RoundStep<Taboo> stepOf(Taboo state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Ready -> begun(state, acted.at());
      case TimeUp timeUp when state.phase() instanceof Ready -> begun(state, timeUp.at());
      case PlayerActed acted when state.phase() instanceof Explaining explaining ->
          actedInTurn(state, explaining, acted);
      case WakeUp wakeUp
          when state.phase() instanceof Explaining
              && state.buzzerLockedUntil() != null
              && !wakeUp.at().isBefore(state.buzzerLockedUntil()) ->
          RoundStep.withoutEffects(state.unlocked());
      case TimeUp timeUp when state.phase() instanceof Explaining explaining ->
          turnEnded(state, explaining, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Closing ->
          RoundStep.withoutEffects(state.in(new Over()));
      case PlayerLeft left -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<Taboo> begun(Taboo state, Instant at) {
    TabooTurn turn = state.currentTurn().orElseThrow();
    Taboo running =
        state.showingNextCard(
            Explaining.showing(
                new TimeLimit(at, at.plusSeconds(state.settings().secondsPerTurn())),
                state.nextCard(),
                at),
            at.plus(BUZZER_LOCK));
    return new RoundStep<>(
        running,
        List.of(new ForEveryone(new TabooTurnStarted(turn.team(), turn.explainer().value()))));
  }

  private static RoundStep<Taboo> actedInTurn(
      Taboo state, Explaining explaining, PlayerActed acted) {
    Integer choice = acted.input().choice();
    return switch (acted.action()) {
      case BUZZ -> done(state, explaining, TabooOutcome.VIOLATION, acted.player(), acted.at());
      case SUGGEST ->
          choice == null
              ? hinted(state, explaining, acted)
              : done(
                  state,
                  explaining,
                  choice == RIGHT ? TabooOutcome.GUESSED : TabooOutcome.SKIPPED,
                  null,
                  acted.at());
      case ANSWER -> guessed(state, explaining, acted);
      case ACCEPT_ANSWER, DRAW -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<Taboo> hinted(Taboo state, Explaining explaining, PlayerActed acted) {
    String text = Objects.requireNonNull(acted.input().text()).strip();
    return new RoundStep<>(
        state
            .in(explaining.hintedAt(acted.at()))
            .withLine(new TabooLine(acted.player().value(), text, true)),
        List.of(new ForEveryone(new TabooHinted(acted.player().value(), text))));
  }

  private static RoundStep<Taboo> guessed(Taboo state, Explaining explaining, PlayerActed acted) {
    String text = Objects.requireNonNull(acted.input().text()).strip();
    TabooCard card = state.deck().get(explaining.card());
    if (TabooWords.isRightGuess(text, card)) {
      return done(state, explaining, TabooOutcome.GUESSED, acted.player(), acted.at());
    }
    return new RoundStep<>(
        state.withLine(new TabooLine(acted.player().value(), text, false)),
        List.of(new ForEveryone(new TabooMissed(acted.player().value(), text))));
  }

  private static RoundStep<Taboo> done(
      Taboo state, Explaining explaining, TabooOutcome outcome, @Nullable Nickname by, Instant at) {
    TabooTurn turn = state.currentTurn().orElseThrow();
    String term = state.deck().get(explaining.card()).term();
    int change =
        switch (outcome) {
          case GUESSED -> state.settings().pointsPerTerm();
          case VIOLATION -> -state.settings().pointsPerTerm();
          case SKIPPED, TIME_UP -> 0;
        };
    String byName = by == null ? null : by.value();
    Taboo noted = state.withDone(new TabooDoneCard(term, outcome, byName), change);
    RoundEffect cardDone =
        new ForEveryone(
            new TabooCardDone(
                turn.team(), turn.explainer().value(), term, outcome, byName, noted.turnPoints()));
    if (!noted.hasCardsLeft()) {
      RoundStep<Taboo> ended = turnEnded(noted, at);
      return new RoundStep<>(ended.state(), prepend(cardDone, ended.effects()));
    }
    return new RoundStep<>(
        noted.showingNextCard(
            Explaining.showing(explaining.timeLimit(), noted.nextCard(), at), at.plus(BUZZER_LOCK)),
        List.of(cardDone));
  }

  /** The time is up or the explainer left: the running card counts as timed out. */
  private static RoundStep<Taboo> turnEnded(Taboo state, Explaining explaining, Instant at) {
    TabooTurn turn = state.currentTurn().orElseThrow();
    String term = state.deck().get(explaining.card()).term();
    Taboo noted = state.withDone(new TabooDoneCard(term, TabooOutcome.TIME_UP, null), 0);
    RoundStep<Taboo> ended = turnEnded(noted, at);
    RoundEffect cardDone =
        new ForEveryone(
            new TabooCardDone(
                turn.team(),
                turn.explainer().value(),
                term,
                TabooOutcome.TIME_UP,
                null,
                noted.turnPoints()));
    return new RoundStep<>(ended.state(), prepend(cardDone, ended.effects()));
  }

  private static RoundStep<Taboo> turnEnded(Taboo state, Instant at) {
    TabooTurn turn = state.currentTurn().orElseThrow();
    boolean another = state.turn() + 1 < state.turns().size() && state.hasCardsLeft();
    TabooPhase next =
        another
            ? new Ready(new TimeLimit(at, at.plus(READY)))
            : new Closing(new TimeLimit(at, at.plus(CLOSING)));
    return new RoundStep<>(
        state.turnEnded(next),
        List.of(
            new ForEveryone(
                new TabooTurnOver(turn.team(), turn.explainer().value(), state.turnPoints()))));
  }

  private static RoundStep<Taboo> left(Taboo state, PlayerLeft left) {
    Nickname player = left.player();
    return switch (state.phase()) {
      case Explaining explaining when state.isExplainer(player) ->
          turnEnded(state.without(player, true), explaining, left.at());
      case Explaining explaining -> RoundStep.withoutEffects(state.without(player, true));
      case Ready ready -> readyWithout(state.without(player, false), left.at());
      case Closing closing -> RoundStep.withoutEffects(state.without(player, true));
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<Taboo> readyWithout(Taboo state, Instant at) {
    if (state.currentTurn().isPresent()) {
      return RoundStep.withoutEffects(state);
    }
    return RoundStep.withoutEffects(
        state.in(
            state.previousTurn() == null
                ? new Over()
                : new Closing(new TimeLimit(at, at.plus(CLOSING)))));
  }

  private static List<RoundEffect> prepend(RoundEffect first, List<RoundEffect> rest) {
    List<RoundEffect> all = new ArrayList<>();
    all.add(first);
    all.addAll(rest);
    return List.copyOf(all);
  }

  @Override
  public boolean allows(Taboo state, Nickname player, RoundAction action) {
    if (!state.participates(player)) {
      return false;
    }
    return switch (action) {
      case SUGGEST ->
          (state.phase() instanceof Ready || state.phase() instanceof Explaining)
              && state.isExplainer(player);
      case BUZZ ->
          state.phase() instanceof Explaining
              && state.buzzerLockedUntil() == null
              && state.isGuardian(player);
      case ANSWER ->
          state.phase() instanceof Explaining
              && state.settings().explaining() == TabooExplaining.TYPED
              && state.isGuesser(player);
      case ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(Taboo state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.SUGGEST) {
      checkSuggestion(state, input);
    }
    if (action == RoundAction.ANSWER) {
      String guess = input.text();
      if (guess == null || guess.isBlank()) {
        throw new RejectionException("Bitte gib einen Tipp ein.");
      }
      if (guess.length() > MAX_GUESS_LENGTH) {
        throw new RejectionException("Der Tipp ist zu lang.");
      }
    }
  }

  private static void checkSuggestion(Taboo state, RoundInput input) {
    Integer choice = input.choice();
    if (choice != null) {
      boolean fits =
          state.phase() instanceof Ready
              ? choice == GO
              : state.phase() instanceof Explaining && (choice == RIGHT || choice == SKIP);
      if (!fits) {
        throw new RejectionException(NOT_ALLOWED);
      }
      return;
    }
    String hint = input.text();
    if (hint == null
        || !(state.phase() instanceof Explaining)
        || state.settings().explaining() != TabooExplaining.TYPED) {
      throw new RejectionException(NOT_ALLOWED);
    }
    if (hint.isBlank()) {
      throw new RejectionException("Bitte gib einen Hinweis ein.");
    }
    if (hint.length() > MAX_HINT_LENGTH) {
      throw new RejectionException("Der Hinweis ist zu lang.");
    }
    Optional<String> problem = TabooWords.problemWith(hint, state.runningCard().orElseThrow());
    if (problem.isPresent()) {
      throw new RejectionException(problem.get());
    }
  }

  @Override
  public TabooView viewFor(Taboo state, Viewer viewer) {
    return TabooView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(Taboo state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit());
      case Explaining explaining -> Optional.of(explaining.timeLimit());
      case Closing closing -> Optional.of(closing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(Taboo state) {
    return state.phase() instanceof Explaining
        ? Optional.ofNullable(state.buzzerLockedUntil())
        : Optional.empty();
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  // Bots neither hear nor speak: with spoken hints they sit the round out.
  @Override
  public boolean thinkingBotsCanPlay(TabooSettings settings) {
    return settings.explaining() == TabooExplaining.TYPED;
  }

  @Override
  public TabooSettings settingsAgainstBots() {
    return new TabooSettings(2, 60, 5, TabooExplaining.TYPED, null, null);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      Taboo state, Nickname bot, BotLevel level, BotMind mind) {
    return TabooBot.moveOf(state, bot, level, mind);
  }

  @Override
  public Optional<Instant> resultEndsAt(Taboo state) {
    return state.phase() instanceof Closing closing
        ? Optional.of(closing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(Taboo state, Nickname player) {
    // Cards change within seconds, so the one meant may be gone: all cards of the turn, latest
    // first.
    TabooPreviousTurn previous = state.previousTurn();
    int done =
        state.phase() instanceof TabooPhase.Explaining || previous == null
            ? state.doneCards().size()
            : previous.cards().size();
    int from = Math.max(0, state.nextCard() - done - 1);
    return state.deck().subList(from, state.nextCard()).reversed().stream()
        .map(card ->
            new CatalogEntry(
                card.id(),
                card.term()
                    + " Verboten: "
                    + card.forbidden().stream()
                        .map(ForbiddenWord::word)
                        .collect(Collectors.joining(", "))))
        .toList();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(Taboo state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    return Optional.of(
        state.points().entrySet().stream()
            .collect(Collectors.toMap(Map.Entry::getKey, entry -> Math.max(0, entry.getValue()))));
  }
}

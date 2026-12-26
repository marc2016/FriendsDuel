package de.friendsduel.round.countryoutlines;

import de.friendsduel.geography.OutlineCatalog;
import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.geography.OutlineMaps;
import de.friendsduel.geography.OutlinePack;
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
import de.friendsduel.round.countryoutlines.CountryOutlinesChoices.OutlineChoicePack;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineHintShown;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineMissed;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineRevealed;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineSolved;
import de.friendsduel.round.countryoutlines.OutlinePhase.Guessing;
import de.friendsduel.round.countryoutlines.OutlinePhase.Over;
import de.friendsduel.round.countryoutlines.OutlinePhase.Revealed;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/**
 * "Ländersache": everybody sees the outline of a country and types its name. Every few seconds a
 * hint is added and the answer is worth a point less. The first right answer of a team counts.
 */
@Component
class CountryOutlinesRoundType implements RoundType<CountryOutlinesSettings, CountryOutlines> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Nur der Umriss ist zu sehen: Welches Land ist das? Alle raten gleichzeitig, und je weniger Hinweise dein Team braucht, desto mehr Punkte bekommt es.",
          List.of(
              "Schau dir den Umriss an und tippe das Land ein.",
              "Nach und nach kommen Hinweise dazu, dafür gibt es weniger Punkte.",
              "Du hast einen Versuch je Hinweis, die erste richtige Antwort zählt fürs Team."),
          Lineup.EVERYONE,
          6);

  static final int LONGEST_ANSWER = 60;
  static final Duration REVEALED = Duration.ofSeconds(9);

  private final OutlineCatalog catalog;
  private final OutlineMaps maps;

  CountryOutlinesRoundType(OutlineCatalog catalog, OutlineMaps maps) {
    this.catalog = catalog;
    this.maps = maps;
  }

  @Override
  public String id() {
    return "countryOutlines";
  }

  @Override
  public String name() {
    return "Ländersache";
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public GameLevel level() {
    return GameLevel.INTERMEDIATE;
  }

  @Override
  public boolean offered() {
    return catalog.allPacks().stream().anyMatch(pack -> pack.selectableEntries() > 0);
  }

  @Override
  public String notOfferedReason() {
    return "Im Katalog ist kein Umriss auswählbar.";
  }

  @Override
  public CountryOutlinesSettings defaultSettings() {
    return new CountryOutlinesSettings(8, 10, "laender-leicht", "Länder: leicht");
  }

  @Override
  public Class<CountryOutlinesSettings> settingsType() {
    return CountryOutlinesSettings.class;
  }

  @Override
  public void checkSettings(CountryOutlinesSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    OutlinePack pack =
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
        new CountryOutlinesChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new OutlineChoicePack(pack.id(), pack.name(), pack.selectableEntries() > 0))
                .toList()));
  }

  @Override
  public Class<CountryOutlines> stateType() {
    return CountryOutlines.class;
  }

  @Override
  public CountryOutlines start(CountryOutlinesSettings settings, RoundStart start) {
    List<OutlineEntry> entries =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.outlines());
    entries.forEach(entry -> catalog.markDrawn(entry.id()));
    return new CountryOutlines(
        settings,
        start.teams(),
        entries,
        0,
        entries.isEmpty() ? new Over() : guessing(settings, 0, start.at()),
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  /** So many hints from this moment on, the time for the earlier ones being spent. */
  private static Guessing guessing(CountryOutlinesSettings settings, int hints, Instant at) {
    Instant start = at.minusSeconds((long) hints * settings.secondsPerHint());
    long all = (CountryOutlines.HINTS + 1L) * settings.secondsPerHint();
    return new Guessing(hints, new TimeLimit(start, start.plusSeconds(all)));
  }

  /** When the hint after the shown ones is due. */
  static Instant nextHintAt(CountryOutlines state, Guessing guessing) {
    return guessing
        .timeLimit()
        .start()
        .plusSeconds((guessing.hints() + 1L) * state.settings().secondsPerHint());
  }

  @Override
  public RoundStep<CountryOutlines> handle(CountryOutlines state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Guessing guessing ->
          guessed(state, guessing, acted);
      case WakeUp wakeUp when state.phase() instanceof Guessing guessing ->
          hintShown(state, guessing, wakeUp.at(), List.of());
      case TimeUp timeUp when state.phase() instanceof Guessing ->
          revealed(state, timeUp.at(), List.of());
      case TimeUp timeUp when state.phase() instanceof Revealed ->
          RoundStep.withoutEffects(
              state.isLast()
                  ? state.in(new Over())
                  : state.next(guessing(state.settings(), 0, timeUp.at())));
      case PlayerLeft left when state.phase() instanceof Guessing guessing ->
          goingOn(state.without(left.player()), guessing, left.at(), List.of());
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<CountryOutlines> guessed(
      CountryOutlines state, Guessing guessing, PlayerActed acted) {
    String text = Objects.requireNonNull(acted.input().text()).strip();
    Team team = state.teamOf(acted.player()).orElseThrow();
    var guess =
        new OutlineGuess(
            acted.player(), team, guessing.hints(), text, state.entry().isNamedBy(text));
    Record effect =
        guess.right()
            ? new OutlineSolved(acted.player().value(), team, guess.points())
            : new OutlineMissed(acted.player().value());
    return goingOn(state.with(guess), guessing, acted.at(), List.of(new ForEveryone(effect)));
  }

  /** Nobody waits for a hint once everybody has used the guess for the last one. */
  private static RoundStep<CountryOutlines> goingOn(
      CountryOutlines state, Guessing guessing, Instant at, List<RoundEffect> effects) {
    if (state.searching().findAny().isEmpty()) {
      return revealed(state, at, effects);
    }
    return state.searching().allMatch(player -> state.hasTried(player, guessing.hints()))
        ? hintShown(state, guessing, at, effects)
        : new RoundStep<>(state, effects);
  }

  private static RoundStep<CountryOutlines> hintShown(
      CountryOutlines state, Guessing guessing, Instant at, List<RoundEffect> before) {
    int hints = guessing.hints() + 1;
    if (hints > CountryOutlines.HINTS) {
      return revealed(state, at, before);
    }
    return new RoundStep<>(
        state.in(guessing(state.settings(), hints, at)), and(before, new OutlineHintShown(hints)));
  }

  private static RoundStep<CountryOutlines> revealed(
      CountryOutlines state, Instant at, List<RoundEffect> before) {
    boolean solved = state.guesses().stream().anyMatch(OutlineGuess::right);
    return new RoundStep<>(
        state.in(new Revealed(new TimeLimit(at, at.plus(REVEALED)))),
        and(before, new OutlineRevealed(solved)));
  }

  private static List<RoundEffect> and(List<RoundEffect> before, Record effect) {
    return Stream.concat(before.stream(), Stream.of(new ForEveryone(effect))).toList();
  }

  @Override
  public boolean allows(CountryOutlines state, Nickname player, RoundAction action) {
    return action == RoundAction.ANSWER
        && state.phase() instanceof Guessing guessing
        && state.searching().anyMatch(player::equals)
        && !state.hasTried(player, guessing.hints());
  }

  @Override
  public void checkInput(
      CountryOutlines state, Nickname player, RoundAction action, RoundInput input) {
    if (input.text() == null || input.text().isBlank()) {
      throw new RejectionException("Bitte gib eine Antwort ein.");
    }
    if (input.text().length() > LONGEST_ANSWER) {
      throw new RejectionException("Die Antwort ist zu lang.");
    }
  }

  @Override
  public CountryOutlinesView viewFor(CountryOutlines state, Viewer viewer) {
    return CountryOutlinesView.of(state, viewer, maps);
  }

  @Override
  public Optional<TimeLimit> timeLimit(CountryOutlines state) {
    return switch (state.phase()) {
      case Guessing guessing -> Optional.of(guessing.timeLimit());
      case Revealed revealed -> Optional.of(revealed.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(CountryOutlines state) {
    return state.phase() instanceof Guessing guessing && guessing.hints() < CountryOutlines.HINTS
        ? Optional.of(nextHintAt(state, guessing))
        : Optional.empty();
  }

  @Override
  public Optional<Instant> questionStartsAt(CountryOutlines state) {
    return state.phase() instanceof Guessing guessing
        ? Optional.of(guessing.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(CountryOutlines state) {
    return state.phase() instanceof Revealed revealed
        ? Optional.of(revealed.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(CountryOutlines state, Nickname player) {
    return CatalogEntry.at(
        state.entries(), state.current(), entry -> new CatalogEntry(entry.id(), entry.name()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(CountryOutlines state) {
    return state.phase() instanceof Over ? Optional.of(state.points()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(CountryOutlines state, Nickname bot, BotLevel level) {
    return CountryOutlinesBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      CountryOutlines state, Nickname bot, BotLevel level, BotMind mind) {
    return CountryOutlinesBot.thinkingMoveOf(state, bot, level, mind, maps);
  }
}

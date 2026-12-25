package de.friendsduel.round.timeline;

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
import de.friendsduel.round.timeline.TimelineChoices.TimelineChoicePack;
import de.friendsduel.round.timeline.TimelineEffect.TimelineMisplaced;
import de.friendsduel.round.timeline.TimelineEffect.TimelineRevealed;
import de.friendsduel.round.timeline.TimelinePhase.Over;
import de.friendsduel.round.timeline.TimelinePhase.Placing;
import de.friendsduel.round.timeline.TimelinePhase.Revealing;
import de.friendsduel.round.timeline.TimelinePhase.Stealing;
import de.friendsduel.timeline.TimelineCard;
import de.friendsduel.timeline.TimelineCatalog;
import de.friendsduel.timeline.TimelinePack;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class TimelineRoundType implements RoundType<TimelineSettings, Timeline> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Was kam zuerst? Die Teams ordnen Erfindungen, Filme und andere Ereignisse auf einem gemeinsamen Zeitstrahl ein. Wer die richtige Lücke findet, bekommt Punkte.",
          List.of(
              "Dein Team sieht eine neue Karte ohne Jahr.",
              "Jeder wählt eine Lücke auf dem Strahl, die Mehrheit zählt.",
              "Liegt ihr falsch, darf das andere Team die Karte klauen."),
          Lineup.TEAM_VS_TEAM,
          6);

  static final Duration REVEAL = Duration.ofSeconds(9);

  /** Fewer open gaps than this are no riddle: the last one left must be right. */
  private static final int FEWEST_GAPS_TO_STEAL = 2;

  private final TimelineCatalog catalog;

  TimelineRoundType(TimelineCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "timeline";
  }

  @Override
  public String name() {
    return "Zeitstrahl";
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
    return "Der Katalog hat keine Karten für den Zeitstrahl.";
  }

  @Override
  public TimelineSettings defaultSettings() {
    return new TimelineSettings(12, null, null, 30, 15, 10, 5);
  }

  @Override
  public Class<TimelineSettings> settingsType() {
    return TimelineSettings.class;
  }

  @Override
  public void checkSettings(TimelineSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    TimelinePack pack =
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
        new TimelineChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new TimelineChoicePack(pack.id(), pack.name(), pack.selectableCards() > 0))
                .toList()));
  }

  @Override
  public Class<Timeline> stateType() {
    return Timeline.class;
  }

  @Override
  public Timeline start(TimelineSettings settings, RoundStart start) {
    // One card more than the teams place: it lies on the line from the start.
    List<TimelineCard> dealt =
        catalog.deal(Optional.ofNullable(settings.pack()), settings.cards() + 1);
    dealt.forEach(card -> catalog.markPlayed(card.id()));
    List<TimelineCard> deck = new ArrayList<>(dealt);
    List<TimelineCard> line = new ArrayList<>();
    if (!deck.isEmpty()) {
      // The middle one, so that the first card can well belong on either side.
      TimelineCard middle =
          deck.stream()
              .sorted(Comparator.comparingInt(TimelineCard::year))
              .skip(deck.size() / 2)
              .findFirst()
              .orElseThrow();
      deck.remove(middle);
      line.add(middle);
    }
    Timeline round =
        new Timeline(
            settings,
            start.teams(),
            new Random(start.seed()).nextBoolean() ? Team.RED : Team.BLUE,
            List.copyOf(deck),
            List.copyOf(line),
            0,
            new Over(),
            List.of(),
            Set.of(),
            Map.of(Team.RED, 0, Team.BLUE, 0));
    return deck.isEmpty() || !round.hasPlayers()
        ? round
        : round.in(placingFrom(start.at(), settings));
  }

  private static Placing placingFrom(Instant at, TimelineSettings settings) {
    return new Placing(new TimeLimit(at, at.plusSeconds(settings.secondsToPlace())));
  }

  @Override
  public RoundStep<Timeline> handle(Timeline state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> chosen(state, acted);
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(afterReveal(state, timeUp.at()));
      case TimeUp timeUp -> decided(state, timeUp.at());
      case PlayerLeft left -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<Timeline> chosen(Timeline state, PlayerActed acted) {
    Integer gap = acted.input().choice();
    if (gap == null || !state.mayChoose(acted.player())) {
      return RoundStep.withoutEffects(state);
    }
    // Who only logs in what they were for already keeps the moment of their tip.
    Instant since =
        state
            .tipOf(acted.player())
            .filter(tip -> tip.gap() == gap)
            .map(TimelineTip::at)
            .orElse(acted.at());
    boolean locked = acted.action() == RoundAction.ANSWER;
    Timeline withTip = state.with(new TimelineTip(acted.player(), gap, since, locked));
    return withTip.everyoneLocked()
        ? decided(withTip, acted.at())
        : RoundStep.withoutEffects(withTip);
  }

  private static RoundStep<Timeline> left(Timeline state, PlayerLeft left) {
    Optional<Team> atTurn = state.atTurn();
    Team placer = state.placer();
    Timeline without = state.without(left.player());
    if (atTurn.isEmpty()) {
      return RoundStep.withoutEffects(without);
    }
    if (!without.hasPlayers()) {
      return RoundStep.withoutEffects(without.in(new Over()));
    }
    if (without.placer() != placer) {
      // The team of this card has nobody left, so the other one takes it over from the start.
      return RoundStep.withoutEffects(
          without.withTips(List.of()).in(placingFrom(left.at(), state.settings())));
    }
    return without.everyoneLocked()
        ? decided(without, left.at())
        : RoundStep.withoutEffects(without);
  }

  /** The team at turn has chosen its gap or let the time run out. */
  private static RoundStep<Timeline> decided(Timeline state, Instant at) {
    Optional<Integer> gap = state.chosenGap();
    boolean right = gap.filter(state::fits).isPresent();
    Team placer = state.placer();
    return switch (state.phase()) {
      case Placing placing when right ->
          revealed(state, gap.orElseThrow(), placer, state.points(), at);
      case Placing placing -> {
        TimeLimit limit = new TimeLimit(at, at.plusSeconds(state.settings().secondsToSteal()));
        Timeline stealing = state.withTips(List.of()).in(new Stealing(limit, gap.orElse(null)));
        yield state.participantsOf(Timeline.opponentOf(placer)).isEmpty()
                || stealing.openGaps().size() < FEWEST_GAPS_TO_STEAL
            ? revealed(state, state.rightGap(), null, 0, at)
            : new RoundStep<>(stealing, List.of(new ForEveryone(new TimelineMisplaced(placer))));
      }
      case Stealing stealing when right ->
          revealed(state, gap.orElseThrow(), Timeline.opponentOf(placer), state.stealPoints(), at);
      case Stealing stealing -> revealed(state, state.rightGap(), null, 0, at);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<Timeline> revealed(
      Timeline state, int position, @Nullable Team scorer, int points, Instant at) {
    var result = new TimelineResult(position, state.placer(), scorer, points);
    return new RoundStep<>(
        state.withCardOnLine(result).in(new Revealing(new TimeLimit(at, at.plus(REVEAL)), result)),
        List.of(new ForEveryone(new TimelineRevealed(scorer, points))));
  }

  private static Timeline afterReveal(Timeline state, Instant at) {
    return state.isLastCard() || !state.hasPlayers()
        ? state.in(new Over())
        : state.withNextCard(placingFrom(at, state.settings()));
  }

  @Override
  public boolean allows(Timeline state, Nickname player, RoundAction action) {
    return switch (action) {
      case SUGGEST, ANSWER -> state.mayChoose(player);
      case BUZZ, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(Timeline state, Nickname player, RoundAction action, RoundInput input) {
    if (input.choice() == null || !state.openGaps().contains(input.choice())) {
      throw new RejectionException("Diese Lücke gibt es nicht.");
    }
  }

  @Override
  public TimelineView viewFor(Timeline state, Viewer viewer) {
    return TimelineView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(Timeline state) {
    return switch (state.phase()) {
      case Placing placing -> Optional.of(placing.timeLimit());
      case Stealing stealing -> Optional.of(stealing.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> resultEndsAt(Timeline state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(Timeline state, Nickname player) {
    return CatalogEntry.at(
        state.deck(),
        state.current(),
        card ->
            new CatalogEntry(card.id(), card.title() + " " + card.event() + ": " + card.year()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(Timeline state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(Timeline state, Nickname bot, BotLevel level) {
    return TimelineBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      Timeline state, Nickname bot, BotLevel level, BotMind mind) {
    return TimelineBot.thinkingMoveOf(state, bot, level, mind);
  }
}

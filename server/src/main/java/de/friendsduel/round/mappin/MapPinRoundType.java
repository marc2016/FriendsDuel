package de.friendsduel.round.mappin;

import de.friendsduel.places.MapPlace;
import de.friendsduel.places.MapPlaceCatalog;
import de.friendsduel.places.MapPlacePack;
import de.friendsduel.places.MapPoint;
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
import de.friendsduel.round.mappin.MapPinChoices.MapPinPack;
import de.friendsduel.round.mappin.MapPinEffect.MapPinLocked;
import de.friendsduel.round.mappin.MapPinEffect.MapPinRevealed;
import de.friendsduel.round.mappin.MapPinPhase.Over;
import de.friendsduel.round.mappin.MapPinPhase.Pinning;
import de.friendsduel.round.mappin.MapPinPhase.Revealing;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

@Component
class MapPinRoundType implements RoundType<MapPinSettings, MapPin> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Eine Deutschlandkarte ohne Namen und ein gesuchter Ort. Alle stecken geheim ihre Nadel, die nächste holt die Punkte.",
          List.of(
              "Ein Ort wird genannt, etwa eine Stadt, ein Berg oder ein Schloss.",
              "Alle stecken geheim ihre Nadel in die Karte.",
              "Die nächste Nadel holt die Punkte für ihr Team."),
          Lineup.EVERYONE,
          5);

  static final Duration REVEAL = Duration.ofSeconds(12);

  private final MapPlaceCatalog catalog;

  MapPinRoundType(MapPlaceCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "mapPin";
  }

  @Override
  public String name() {
    return "Wo liegt das?";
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
    return catalog.allPacks().stream().anyMatch(pack -> pack.selectablePlaces() > 0);
  }

  @Override
  public String notOfferedReason() {
    return "Der Katalog hat keine Orte.";
  }

  @Override
  public MapPinSettings defaultSettings() {
    return new MapPinSettings(5, null, null, 30, 10, 5, true);
  }

  @Override
  public Class<MapPinSettings> settingsType() {
    return MapPinSettings.class;
  }

  @Override
  public void checkSettings(MapPinSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    MapPlacePack pack =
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
        new MapPinChoices(
            catalog.allPacks().stream()
                .map(pack -> new MapPinPack(pack.id(), pack.name(), pack.selectablePlaces() > 0))
                .toList()));
  }

  @Override
  public Class<MapPin> stateType() {
    return MapPin.class;
  }

  @Override
  public MapPin start(MapPinSettings settings, RoundStart start) {
    List<MapPlace> places = catalog.pick(Optional.ofNullable(settings.pack()), settings.places());
    places.forEach(place -> catalog.markAsked(place.id()));
    return new MapPin(
        settings,
        start.teams(),
        places,
        0,
        places.isEmpty() ? new Over() : pinningFrom(start.at(), settings),
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Override
  public RoundStep<MapPin> handle(MapPin state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Pinning -> pinned(state, acted);
      case TimeUp timeUp when state.phase() instanceof Pinning -> revealed(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(
              state.isLastPlace()
                  ? state.in(new Over())
                  : state.next(pinningFrom(timeUp.at(), state.settings())));
      case PlayerLeft left when state.phase() instanceof Pinning -> {
        MapPin without = state.without(left.player());
        yield without.everyoneLocked()
            ? revealed(without, left.at())
            : RoundStep.withoutEffects(without);
      }
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static Pinning pinningFrom(Instant at, MapPinSettings settings) {
    return new Pinning(new TimeLimit(at, at.plusSeconds(settings.secondsToPin())));
  }

  private static RoundStep<MapPin> pinned(MapPin state, PlayerActed acted) {
    MapPoint point = pointIn(acted.input());
    // Where a loose pin is only matters once the time is up, so nobody has to hear of it.
    if (acted.action() == RoundAction.SUGGEST) {
      return RoundStep.light(state.with(new PlayerPin(acted.player(), point, false)), List.of());
    }
    MapPin locked = state.with(new PlayerPin(acted.player(), point, true));
    RoundEffect effect = new ForEveryone(new MapPinLocked(acted.player().value()));
    if (!locked.everyoneLocked()) {
      return new RoundStep<>(locked, List.of(effect));
    }
    RoundStep<MapPin> reveal = revealed(locked, acted.at());
    return new RoundStep<>(
        reveal.state(), Stream.concat(Stream.of(effect), reveal.effects().stream()).toList());
  }

  private static RoundStep<MapPin> revealed(MapPin state, Instant at) {
    PinResult result =
        PinResult.scored(
            state.place().point(), state.pins(), state.teamOfEachPlayer(), state.settings());
    return new RoundStep<>(
        state
            .scoring(result.points())
            .in(new Revealing(new TimeLimit(at, at.plus(REVEAL)), result)),
        List.of(new ForEveryone(new MapPinRevealed(result.winners()))));
  }

  /** {@code SUGGEST} moves the pin, {@code ANSWER} locks it. */
  @Override
  public boolean allows(MapPin state, Nickname player, RoundAction action) {
    return switch (action) {
      case SUGGEST, ANSWER ->
          state.phase() instanceof Pinning
              && state.participates(player)
              && !state.hasLocked(player);
      case BUZZ, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(MapPin state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.SUGGEST || action == RoundAction.ANSWER) {
      pointIn(input);
    }
  }

  private static MapPoint pointIn(RoundInput input) {
    return Optional.ofNullable(input.text())
        .flatMap(MapPoint::read)
        .orElseThrow(() -> new RejectionException("Bitte steck deine Nadel in die Karte."));
  }

  @Override
  public MapPinView viewFor(MapPin state, Viewer viewer) {
    return MapPinView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(MapPin state) {
    return switch (state.phase()) {
      case Pinning pinning -> Optional.of(pinning.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(MapPin state, Nickname bot, BotLevel level) {
    return MapPinBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      MapPin state, Nickname bot, BotLevel level, BotMind mind) {
    return MapPinBot.thinkingMoveOf(state, bot, level, mind);
  }

  @Override
  public Optional<Instant> questionStartsAt(MapPin state) {
    return state.phase() instanceof Pinning pinning
        ? Optional.of(pinning.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(MapPin state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(MapPin state, Nickname player) {
    return CatalogEntry.at(
        state.places(),
        state.current(),
        place -> new CatalogEntry(place.id(), place.question() + " Antwort: " + place.answer()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(MapPin state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}

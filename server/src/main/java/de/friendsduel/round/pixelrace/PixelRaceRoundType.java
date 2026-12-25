package de.friendsduel.round.pixelrace;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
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
import de.friendsduel.round.pixelrace.PixelRaceEffect.CarsMoved;
import de.friendsduel.round.pixelrace.PixelRaceEffect.ExtraUsed;
import de.friendsduel.round.pixelrace.PixelRaceEffect.RaceStarted;
import de.friendsduel.round.pixelrace.PixelRacePhase.Over;
import de.friendsduel.round.pixelrace.PixelRacePhase.Racing;
import de.friendsduel.round.pixelrace.PixelRacePhase.Ready;
import de.friendsduel.round.pixelrace.PixelRacePhase.Result;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.stream.IntStream;
import org.springframework.stereotype.Component;

/**
 * Everybody drives a car around a track at the same time. The cars speed up by themselves; the
 * players steer and use what they find in the boxes.
 */
@Component
class PixelRaceRoundType implements RoundType<PixelRaceSettings, PixelRace> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Autorennen von oben, das Handy ist das Lenkrad. Legt den anderen Öl und"
              + " Bananenschalen in den Weg. Punkte gibt es nach dem Durchschnitt der Plätze im"
              + " Team.",
          List.of(
              "Gas gibt dein Auto von selbst, du lenkst nur nach links und rechts.",
              "Bleib auf der Straße, daneben wirst du langsam.",
              "Fahr durch eine Kiste und setz dein Extra im richtigen Moment ein."),
          Lineup.EVERYONE,
          2);

  @Override
  public String id() {
    return "pixelRace";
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
  public String name() {
    return "Pixel-Rennen";
  }

  @Override
  public PixelRaceSettings defaultSettings() {
    return new PixelRaceSettings(3, null);
  }

  @Override
  public Class<PixelRaceSettings> settingsType() {
    return PixelRaceSettings.class;
  }

  @Override
  public Class<PixelRace> stateType() {
    return PixelRace.class;
  }

  @Override
  public PixelRace start(PixelRaceSettings settings, RoundStart start) {
    Random random = new Random(start.seed());
    TrackId[] tracks = TrackId.values();
    TrackId drawn = tracks[random.nextInt(tracks.length)];
    TrackId track = settings.track() == null ? drawn : settings.track();
    List<Racer> racers = onTheGrid(start.teams(), Road.of(track), random);
    return new PixelRace(
        settings,
        track,
        start.seed(),
        0,
        racers,
        Collections.nCopies(Road.of(track).boxSpots().size(), 0),
        List.of(),
        1,
        racers.isEmpty() ? new Over() : new Ready(limitFrom(start.at(), RaceRules.READY)));
  }

  /** In an order drawn anew for each race. */
  private static List<Racer> onTheGrid(Map<Team, List<Nickname>> teams, Road road, Random random) {
    record Entry(Nickname player, Team team) {}

    List<Entry> entries = new ArrayList<>();
    for (Team team : Team.values()) {
      teams.getOrDefault(team, List.of()).forEach(player -> entries.add(new Entry(player, team)));
    }
    Collections.shuffle(entries, random);
    double spacing = road.at(0).distanceTo(road.at(1).x(), road.at(1).y());
    return IntStream.range(0, entries.size())
        .mapToObj(number ->
            Racer.atTheStart(
                entries.get(number).player(),
                entries.get(number).team(),
                number,
                road,
                RaceRules.ROW_DEPTH / spacing))
        .toList();
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  @Override
  public RoundStep<PixelRace> handle(PixelRace race, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(race, acted);
      case WakeUp wakeUp ->
          race.phase() instanceof Racing racing
              ? ticked(race, racing, wakeUp.at())
              : RoundStep.withoutEffects(race);
      case TimeUp timeUp -> timeUp(race, timeUp.at());
      case PlayerLeft left -> RoundStep.withoutEffects(left(race, left));
    };
  }

  private static RoundStep<PixelRace> timeUp(PixelRace race, Instant at) {
    return switch (race.phase()) {
      case Ready ready ->
          new RoundStep<>(
              race.in(
                  new Racing(
                      at,
                      limitFrom(at, RaceRules.LONGEST_LAP.multipliedBy(race.settings().laps())))),
              List.of(new ForEveryone(new RaceStarted())));
      case Racing racing -> RoundStep.withoutEffects(decided(race, at));
      case Result result -> RoundStep.withoutEffects(race.in(new Over()));
      case Over over -> RoundStep.withoutEffects(race);
    };
  }

  private static RoundStep<PixelRace> acted(PixelRace race, PlayerActed acted) {
    Optional<Racer> racing =
        race.phase() instanceof Racing
            ? race.racer(acted.player()).filter(Racer::isRacing)
            : Optional.empty();
    if (racing.isEmpty()) {
      return RoundStep.light(race, List.of());
    }
    Racer racer = racing.get();
    return switch (Command.of(acted.input().text())) {
      case Command.Steer steer ->
          RoundStep.light(race.with(racer.steered(steer, race.tick())), List.of());
      case Command.Use use -> used(race, racer);
    };
  }

  private static RoundStep<PixelRace> used(PixelRace race, Racer racer) {
    Extra extra = racer.extra();
    if (extra == null) {
      return RoundStep.light(race, List.of());
    }
    Racer without = racer.with(null, race.tick());
    PixelRace after =
        switch (extra) {
          case TURBO -> race.with(without.withTurbo());
          case BLASE -> race.with(without.withBubble());
          case OEL, BANANE -> race.with(without).withTrap(extra, behind(racer.car()));
        };
    return RoundStep.light(
        after, List.of(new ForEveryone(new ExtraUsed(racer.player().value(), extra))));
  }

  private static Spot behind(Car car) {
    return new Spot(
        car.x() - Math.cos(car.heading()) * RaceRules.TRAP_BEHIND,
        car.y() - Math.sin(car.heading()) * RaceRules.TRAP_BEHIND);
  }

  private static RoundStep<PixelRace> ticked(PixelRace race, Racing racing, Instant at) {
    RaceTick tick = RaceTick.of(race);
    PixelRace after = tick.race();
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(new ForEveryone(new CarsMoved(RacePicture.of(after))));
    effects.addAll(tick.effects());
    if (after.isDecided()) {
      return new RoundStep<>(decided(after, at), effects);
    }
    boolean firstArrived =
        race.racers().stream().allMatch(Racer::isRacing)
            && !after.racers().stream().allMatch(Racer::isRacing);
    return firstArrived
        ? new RoundStep<>(
            after.in(new Racing(racing.start(), limitFrom(at, RaceRules.AFTER_THE_FIRST))), effects)
        : RoundStep.light(after, effects);
  }

  private static PixelRace left(PixelRace race, PlayerLeft left) {
    PixelRace without = race.without(left.player());
    if (without.racers().isEmpty()) {
      return without.in(new Over());
    }
    return race.phase() instanceof Racing && without.isDecided()
        ? decided(without, left.at())
        : without;
  }

  private static PixelRace decided(PixelRace race, Instant at) {
    return race.in(new Result(limitFrom(at, RaceRules.RESULT)));
  }

  /**
   * Every player of the round may always send something, because steering can still be on its way
   * when the race ends; what does not fit the phase stays without effect.
   */
  @Override
  public boolean allows(PixelRace race, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(race.phase() instanceof Over)
        && race.racer(player).isPresent();
  }

  @Override
  public void checkInput(PixelRace race, Nickname player, RoundAction action, RoundInput input) {
    Command.of(input.text());
  }

  @Override
  public PixelRaceView viewFor(PixelRace race, Viewer viewer) {
    return PixelRaceView.of(race, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(PixelRace race) {
    return switch (race.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit());
      case Racing racing -> Optional.of(racing.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  /** The devices count the traffic light down to this moment by themselves. */
  @Override
  public Optional<Instant> signalAt(PixelRace race) {
    return race.phase() instanceof Ready(TimeLimit limit)
        ? Optional.of(limit.end())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> wakeUpAt(PixelRace race) {
    return race.phase() instanceof Racing(Instant start, TimeLimit limit)
        ? Optional.of(RaceRules.tickAfter(start, race.tick() + 1))
            .filter(next -> next.isBefore(limit.end()))
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PixelRace race) {
    return race.phase() instanceof Over ? Optional.of(race.points()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(PixelRace race, Nickname bot, BotLevel level) {
    return race.phase() instanceof Racing
        ? race.racer(bot).flatMap(racer -> RaceBots.next(race, racer, level))
        : Optional.empty();
  }
}

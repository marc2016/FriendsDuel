package de.friendsduel.round.taprace;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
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
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceFinished;
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceHandedOver;
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceHeatOver;
import de.friendsduel.round.taprace.TapRaceEffect.TapRaceOver;
import de.friendsduel.round.taprace.TapRacePhase.Countdown;
import de.friendsduel.round.taprace.TapRacePhase.FinalResult;
import de.friendsduel.round.taprace.TapRacePhase.HeatResult;
import de.friendsduel.round.taprace.TapRacePhase.Over;
import de.friendsduel.round.taprace.TapRacePhase.Running;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Everyone taps as fast as they can; every tap brings the own figure closer to the finish. Only the
 * server counts, at most {@link TapRaceRules#TAPS_PER_SECOND} taps a second per runner, so a script
 * gains nothing. The devices report their taps bundled through {@code SUGGEST}.
 */
@Component
class TapRaceRoundType implements RoundType<TapRaceSettings, TapRace> {

  static final String TAP = "tap";

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Tippe so schnell du kannst auf dein Handy: Jeder Tipp bringt deine Figur ein Stück näher ans Ziel. Wer zuerst bei 120 Tipps ist, gewinnt den Lauf.",
          List.of(
              "Alle stehen an der Startlinie, dann geht der Lauf los.",
              "Tippe so schnell du kannst auf dein Handy.",
              "Wer zuerst im Ziel ist, holt Punkte für sein Team."),
          Lineup.EVERYONE,
          2);

  @Override
  public String id() {
    return "tapRace";
  }

  @Override
  public String name() {
    return "Tipp-Rennen";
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
  public TapRaceSettings defaultSettings() {
    return new TapRaceSettings(TapRaceSettings.SOLO, 3, 20);
  }

  @Override
  public Class<TapRaceSettings> settingsType() {
    return TapRaceSettings.class;
  }

  @Override
  public Class<TapRace> stateType() {
    return TapRace.class;
  }

  @Override
  public TapRace start(TapRaceSettings settings, RoundStart start) {
    Map<String, Integer> racePoints = new HashMap<>();
    start.teams().values().forEach(players -> players.forEach(p -> racePoints.put(p.value(), 0)));
    return new TapRace(
        settings,
        start.teams(),
        Set.of(),
        1,
        countdownFrom(start.at()),
        TapRace.lanesFor(settings, start.teams(), Set.of(), 1, start.at()),
        Map.copyOf(racePoints),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  private static Countdown countdownFrom(Instant at) {
    return new Countdown(
        new TimeLimit(at, at.plusSeconds(TapRaceRules.COUNTDOWN_SECONDS)),
        TapRaceRules.COUNTDOWN_SECONDS);
  }

  @Override
  public RoundStep<TapRace> handle(TapRace state, RoundEvent event) {
    return switch (event) {
      case WakeUp wakeUp
          when state.phase() instanceof Countdown countdown && countdown.shown() > 1 ->
          RoundStep.withoutEffects(
              state.in(new Countdown(countdown.timeLimit(), countdown.shown() - 1)));
      case TimeUp timeUp when state.phase() instanceof Countdown ->
          RoundStep.withoutEffects(race(state, timeUp.at()));
      case PlayerActed acted when state.phase() instanceof Running -> tapped(state, acted);
      case TimeUp timeUp when state.phase() instanceof Running -> heatOver(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof HeatResult ->
          state.heat() < state.settings().heats()
              ? RoundStep.withoutEffects(state.nextHeat(countdownFrom(timeUp.at()), timeUp.at()))
              : finalResult(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof FinalResult finalResult ->
          RoundStep.withoutEffects(state.in(new Over(finalResult.winners())));
      case PlayerLeft left when !(state.phase() instanceof Over) -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static TapRace race(TapRace state, Instant at) {
    Duration length = state.settings().relay() ? TapRaceRules.RELAY_RACE : TapRaceRules.SOLO_RACE;
    List<Lane> lanes =
        state.lanes().stream()
            .map(lane -> lane.with(0, null, lane.runners(), Bucket.emptyFrom(at)))
            .toList();
    return state.withLanes(lanes).in(new Running(new TimeLimit(at, at.plus(length))));
  }

  private static RoundStep<TapRace> tapped(TapRace state, PlayerActed acted) {
    Optional<Lane> found = state.laneRunBy(acted.player());
    if (found.isEmpty()) {
      return RoundStep.withoutEffects(state);
    }
    Lane lane = found.get();
    int requested = Objects.requireNonNull(acted.input().choice());
    Bucket.Taken taken = lane.bucket().take(requested, acted.at());
    int legEnd = lane.legEnd(lane.leg() + 1);
    int taps = Math.min(legEnd, lane.taps() + taken.counted());
    List<RoundEffect> effects = new ArrayList<>();
    Lane moved;
    if (taps >= TapRaceRules.DISTANCE) {
      moved = lane.with(taps, acted.at(), lane.runners(), taken.bucket());
    } else if (taps >= legEnd) {
      moved = lane.with(taps, null, lane.runners(), Bucket.emptyFrom(acted.at()));
      effects.add(
          new ForEveryone(
              new TapRaceHandedOver(
                  lane.team(),
                  acted.player().value(),
                  moved.runner().map(Nickname::value).orElse(""))));
    } else {
      moved = lane.with(taps, null, lane.runners(), taken.bucket());
    }
    TapRace next = state.withLanes(replaced(state.lanes(), lane, moved));
    if (moved.finished()) {
      effects.add(
          new ForEveryone(
              new TapRaceFinished(
                  moved.owner(), moved.team(), Placing.currentPlaceOf(next.lanes(), moved))));
    }
    if (next.everyLaneDone()) {
      RoundStep<TapRace> over = heatOver(next, acted.at());
      effects.addAll(over.effects());
      return new RoundStep<>(over.state(), effects);
    }
    return new RoundStep<>(next, effects);
  }

  private static List<Lane> replaced(List<Lane> lanes, Lane old, Lane updated) {
    return lanes.stream().map(lane -> lane == old ? updated : lane).toList();
  }

  private static RoundStep<TapRace> heatOver(TapRace state, Instant at) {
    List<Place> places = Placing.placesOf(state.lanes());
    Map<String, Integer> racePoints = new HashMap<>(state.racePoints());
    Map<Team, Integer> heatsWon = new EnumMap<>(Team.class);
    heatsWon.putAll(state.heatsWon());
    List<Team> winners = List.of();
    if (state.settings().relay()) {
      winners = places.isEmpty() ? List.of() : Placing.heatWinners(places);
      winners.forEach(team -> heatsWon.merge(team, 1, Integer::sum));
    } else {
      places.forEach(place -> racePoints.merge(place.owner(), place.racePoints(), Integer::sum));
    }
    HeatResult result =
        new HeatResult(new TimeLimit(at, at.plus(TapRaceRules.HEAT_RESULT)), places, winners);
    return new RoundStep<>(
        state.scored(result, Map.copyOf(racePoints), Map.copyOf(heatsWon)),
        List.of(new ForEveryone(new TapRaceHeatOver(state.heat(), winners))));
  }

  private static RoundStep<TapRace> finalResult(TapRace state, Instant at) {
    List<Team> winners = winnersOf(state);
    return new RoundStep<>(
        state.in(new FinalResult(new TimeLimit(at, at.plus(TapRaceRules.FINAL_RESULT)), winners)),
        List.of(new ForEveryone(new TapRaceOver(winners))));
  }

  static List<Team> winnersOf(TapRace state) {
    if (state.settings().relay()) {
      return Placing.byHeatsWon(state.heatsWon());
    }
    Map<Team, List<Integer>> perPlayer = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      perPlayer.put(
          team,
          state.playersOf(team).stream()
              .map(player -> state.racePoints().getOrDefault(player.value(), 0))
              .toList());
    }
    return Placing.byAverage(perPlayer);
  }

  private static RoundStep<TapRace> left(TapRace state, PlayerLeft left) {
    Nickname player = left.player();
    List<Lane> lanes;
    if (state.settings().relay()) {
      List<Nickname> remaining = new ArrayList<>();
      for (Team team : Team.values()) {
        if (state.teams().getOrDefault(team, List.of()).contains(player)) {
          remaining.addAll(state.playersOf(team).stream().filter(p -> !p.equals(player)).toList());
        }
      }
      lanes =
          state.lanes().stream()
              .map(lane -> {
                List<Nickname> runners =
                    Relay.withoutPlayer(lane.runners(), lane.leg(), remaining, player);
                boolean wasRunning = lane.runner().equals(Optional.of(player));
                return lane.with(
                    lane.taps(),
                    lane.finishedAt(),
                    runners,
                    wasRunning ? Bucket.emptyFrom(left.at()) : lane.bucket());
              })
              .toList();
    } else {
      lanes = state.lanes().stream().filter(lane -> !lane.owner().equals(player.value())).toList();
    }
    TapRace without = state.without(player, lanes);
    if (state.phase() instanceof Running && without.everyLaneDone()) {
      return heatOver(without, left.at());
    }
    return RoundStep.withoutEffects(without);
  }

  /** Only the current runner of a lane that is not yet finished may report taps. */
  @Override
  public boolean allows(TapRace state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && state.phase() instanceof Running
        && state.takesPart(player)
        && state.laneRunBy(player).isPresent();
  }

  @Override
  public void checkInput(TapRace state, Nickname player, RoundAction action, RoundInput input) {
    Integer taps = input.choice();
    if (!TAP.equals(input.text())
        || taps == null
        || taps < 1
        || taps > TapRaceRules.MOST_TAPS_PER_REPORT) {
      throw new RejectionException("Diesen Spielzug gibt es nicht.");
    }
  }

  @Override
  public TapRaceView viewFor(TapRace state, Viewer viewer) {
    return TapRaceView.of(state, viewer);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(TapRace state, Nickname bot, BotLevel level) {
    return TapRaceBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<TimeLimit> timeLimit(TapRace state) {
    return switch (state.phase()) {
      case Countdown countdown -> Optional.of(countdown.timeLimit());
      case Running running -> Optional.of(running.timeLimit());
      case HeatResult result -> Optional.of(result.timeLimit());
      case FinalResult result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  /** In the countdown the next full second, so that every device shows the same number. */
  @Override
  public Optional<Instant> wakeUpAt(TapRace state) {
    if (state.phase() instanceof Countdown countdown && countdown.shown() > 1) {
      int passed = TapRaceRules.COUNTDOWN_SECONDS - countdown.shown() + 1;
      return Optional.of(countdown.timeLimit().start().plusSeconds(passed));
    }
    return Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(TapRace state) {
    if (!(state.phase() instanceof Over over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      points.put(team, over.winners().contains(team) ? state.settings().points() : 0);
    }
    return Optional.of(points);
  }
}

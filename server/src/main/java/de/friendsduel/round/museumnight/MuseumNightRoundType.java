package de.friendsduel.round.museumnight;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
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
import de.friendsduel.round.museumnight.MuseumNightEffect.AlarmRaised;
import de.friendsduel.round.museumnight.MuseumNightEffect.PowerCut;
import de.friendsduel.round.museumnight.MuseumNightPhase.Over;
import de.friendsduel.round.museumnight.MuseumNightPhase.Playing;
import de.friendsduel.round.museumnight.MuseumNightPhase.Ready;
import de.friendsduel.round.museumnight.MuseumNightPhase.Result;
import de.friendsduel.round.walking.WorldPlace;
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
import java.util.stream.IntStream;
import org.springframework.stereotype.Component;

/**
 * One team sneaks through a dark museum and carries pictures out, because the director has bet that
 * nobody gets past the new alarm system. The other team turns the cameras and walks around as
 * guards. Then they swap.
 */
@Component
class MuseumNightRoundType implements RoundType<MuseumNightSettings, MuseumNight> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Der Museumsdirektor wettet, dass niemand an seiner Alarmanlage vorbeikommt. Ein Team"
              + " schleicht und holt Bilder, das andere dreht Kameras und leuchtet. Danach wird"
              + " getauscht.",
          List.of(
              "Schleich zu einem Bild, halte „Abhängen“ und bring es zum Ausgang.",
              "Kamera: dreh sie und drück „Alarm!“, sobald du jemanden siehst.",
              "Wächter: Leuchte eine Sekunde lang auf jemanden, dann ist er erwischt."),
          Lineup.TEAM_VS_TEAM,
          4);

  @Override
  public String id() {
    return "museumNight";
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
    return "Nacht im Museum";
  }

  @Override
  public MuseumNightSettings defaultSettings() {
    return new MuseumNightSettings(90, 10);
  }

  @Override
  public Class<MuseumNightSettings> settingsType() {
    return MuseumNightSettings.class;
  }

  @Override
  public Class<MuseumNight> stateType() {
    return MuseumNight.class;
  }

  @Override
  public MuseumNight start(MuseumNightSettings settings, RoundStart start) {
    return halfFrom(
        new MuseumNight(
            settings,
            start.teams(),
            start.seed(),
            0,
            start.seed() % 2 == 0 ? Team.BLUE : Team.RED,
            new Over(),
            List.of(),
            List.of(),
            List.of(),
            List.of(),
            0,
            false,
            0,
            null,
            Set.of(),
            List.of()),
        start.at());
  }

  /** The next half with swapped teams; without anyone on one side the round is over. */
  private static MuseumNight halfFrom(MuseumNight before, Instant at) {
    int half = before.half() + 1;
    Team sneakers = before.watchers();
    List<Nickname> sneaking = before.playersOf(sneakers);
    List<Nickname> watching = before.playersOf(before.sneakers());
    if (half > MuseumNightRules.HALVES || sneaking.isEmpty() || watching.isEmpty()) {
      return before.in(new Over());
    }
    int atTheCameras = MuseumNightRules.operators(watching.size());
    List<Figure> figures = new ArrayList<>();
    for (int index = 0; index < sneaking.size(); index++) {
      figures.add(Figure.at(startPlace(index), sneaking.get(index), false, at));
    }
    for (int index = atTheCameras; index < watching.size(); index++) {
      figures.add(MuseumNight.guardAt(index - atTheCameras, watching.get(index), at));
    }
    return new MuseumNight(
        before.settings(),
        before.teams(),
        before.seed(),
        half,
        sneakers,
        new Ready(limitFrom(at, MuseumNightRules.READY)),
        List.copyOf(figures),
        IntStream.range(0, atTheCameras)
            .mapToObj(index -> new Operator(watching.get(index), index, 0, 0))
            .toList(),
        IntStream.range(0, MuseumNightRules.cameras(sneaking.size())).mapToObj(Camera::at).toList(),
        picturesFor(sneaking.size(), before.seed() * 31 + half),
        0,
        false,
        0,
        null,
        before.removed(),
        before.results());
  }

  private static WorldPlace startPlace(int index) {
    List<WorldPlace> exits = Museum.MUSEUM.exits();
    WorldPlace exit = exits.get(index % exits.size());
    int pair = index / exits.size();
    return new WorldPlace(exit.x() + (pair + 1) / 2 * (pair % 2 == 0 ? 16 : -16), exit.y());
  }

  private static List<Picture> picturesFor(int sneakers, long seed) {
    List<Integer> places =
        new ArrayList<>(IntStream.range(0, Museum.MUSEUM.places().size()).boxed().toList());
    Collections.shuffle(places, new Random(seed));
    return places.stream()
        .limit(MuseumNightRules.pictures(sneakers))
        .sorted()
        .map(Picture::at)
        .toList();
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  @Override
  public RoundStep<MuseumNight> handle(MuseumNight state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(state, acted);
      case WakeUp wakeUp ->
          state.phase() instanceof Playing
              ? endedOnceDecided(MuseumTick.after(state), wakeUp.at())
              : RoundStep.withoutEffects(state);
      case TimeUp timeUp ->
          RoundStep.withoutEffects(
              switch (state.phase()) {
                case Ready ready ->
                    state.in(
                        new Playing(
                            limitFrom(
                                timeUp.at(), Duration.ofSeconds(state.settings().halfSeconds()))));
                case Playing playing -> ended(state, timeUp.at());
                case Result result -> halfFrom(state, timeUp.at());
                case Over over -> state;
              });
      case PlayerLeft left -> RoundStep.withoutEffects(left(state, left));
    };
  }

  private static RoundStep<MuseumNight> endedOnceDecided(RoundStep<MuseumNight> step, Instant at) {
    return step.state().isDecided()
        ? new RoundStep<>(ended(step.state(), at), step.effects())
        : step;
  }

  private static MuseumNight ended(MuseumNight state, Instant at) {
    return state.withResult(
        new Result(limitFrom(at, MuseumNightRules.RESULT)),
        MuseumResult.of(
            state.sneakers(),
            state.broughtOut(),
            state.pictures().size(),
            state.settings().points()));
  }

  private static MuseumNight left(MuseumNight state, PlayerLeft left) {
    boolean running = state.phase() instanceof Ready || state.phase() instanceof Playing;
    MuseumNight without = state.without(left.player(), left.at());
    return running && without.isDecided() ? ended(without, left.at()) : without;
  }

  private static RoundStep<MuseumNight> acted(MuseumNight state, PlayerActed acted) {
    Command command = Command.of(acted.input().text());
    if (!(state.phase() instanceof Playing) || command.half() != state.half()) {
      return RoundStep.light(state, List.of());
    }
    Optional<Figure> figure = state.figureOf(acted.player());
    Optional<Operator> operator = state.operatorOf(acted.player());
    Optional<Figure> sneaker =
        figure.filter(Figure::sneaks).filter(each -> !each.isOut(state.tick()));
    return switch (command) {
      case Command.Walk walk ->
          RoundStep.light(
              figure
                  .filter(each -> walk.step() > each.step())
                  .map(each -> walked(state, each, walk, acted.at()))
                  .orElse(state),
              List.of());
      case Command.Hang hang ->
          RoundStep.light(
              sneaker.map(each -> hanging(state, each, hang.held())).orElse(state), List.of());
      case Command.CutPower cut ->
          sneaker.isPresent() && !state.powerCut()
              ? new RoundStep<>(
                  state.withoutPower(),
                  List.of(new ForEveryone(new PowerCut(acted.player().value()))))
              : RoundStep.light(state, List.of());
      case Command.Choose choose ->
          RoundStep.withoutEffects(
              operator.isPresent() && isFree(state, choose.camera())
                  ? state.withOperator(acted.player(), each -> each.at(choose.camera()))
                  : state);
      case Command.Turn turn ->
          RoundStep.light(
              state.withOperator(acted.player(), each -> each.turning(turn.direction())),
              List.of());
      case Command.Alarm alarm ->
          operator
              .filter(each -> state.hasPower() && state.tick() >= each.alarmAgainAt())
              .flatMap(each -> alarmed(state, each))
              .orElse(RoundStep.light(state, List.of()));
    };
  }

  private static MuseumNight walked(
      MuseumNight state, Figure figure, Command.Walk walk, Instant at) {
    double pace =
        figure.guards()
            ? MuseumNightRules.PACE_OF_A_GUARD
            : MuseumNightRules.paceOfASneaker(state.carriedBy(figure.player()));
    return state.withFigure(figure.player(), each -> each.walked(walk, pace, state.tick(), at));
  }

  private static MuseumNight hanging(MuseumNight state, Figure sneaker, boolean held) {
    if (!held) {
      return state.withFigure(sneaker.player(), each -> each.hangingFrom(Figure.NOT_HANGING));
    }
    return sneaker.isHanging() || MuseumTick.pictureInReach(state, sneaker).isEmpty()
        ? state
        : state.withFigure(sneaker.player(), each -> each.hangingFrom(state.tick()));
  }

  private static boolean isFree(MuseumNight state, int camera) {
    return camera >= 0
        && camera < state.cameras().size()
        && state.operators().stream().noneMatch(operator -> operator.camera() == camera);
  }

  private static Optional<RoundStep<MuseumNight>> alarmed(MuseumNight state, Operator operator) {
    Light light = Light.of(state.cameras().get(operator.camera()));
    return state.sneaking().stream()
        .filter(sneaker -> !sneaker.isOut(state.tick()) && light.reaches(sneaker))
        .findFirst()
        .map(sneaker -> {
          WorldPlace place = sneaker.walker().place();
          return new RoundStep<>(
              state
                  .withAlarm(new Spotted(place, state.tick()))
                  .withOperator(operator.player(), each -> each.afterAnAlarm(state.tick())),
              List.of(
                  new ForEveryone(
                      new AlarmRaised(
                          operator.player().value(), Museum.roomAt(place), place.x(), place.y()))));
        });
  }

  /**
   * Every player of the round may always send something, because a step can still be on its way
   * when the half ends; what does not fit the phase stays without effect.
   */
  @Override
  public boolean allows(MuseumNight state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(state.phase() instanceof Over)
        && state.takesPart(player);
  }

  @Override
  public void checkInput(MuseumNight state, Nickname player, RoundAction action, RoundInput input) {
    Command.of(input.text());
  }

  @Override
  public MuseumNightView viewFor(MuseumNight state, Viewer viewer) {
    return MuseumNightView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(MuseumNight state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit());
      case Playing playing -> Optional.of(playing.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(MuseumNight state) {
    return state.phase() instanceof Playing playing
        ? Optional.of(MuseumNightRules.tickAfter(playing.timeLimit().start(), state.tick() + 1))
            .filter(next -> next.isBefore(playing.timeLimit().end()))
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(MuseumNight state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (MuseumResult result : state.results()) {
      result.points().forEach((team, more) -> points.merge(team, more, Integer::sum));
    }
    return Optional.of(points);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(MuseumNight state, Nickname bot, BotLevel level) {
    return MuseumNightBot.move(state, bot, level);
  }
}

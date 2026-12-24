package de.friendsduel.round.museumnight;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.UnaryOperator;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * A round of the night in the museum.
 *
 * @param half 1 or 2
 * @param sneakers the team that sneaks in this half
 * @param figures the sneakers and the guards
 * @param operators who sits at the cameras
 * @param tick the ticks played since the half began
 * @param powerCut whether the sneakers have cut the power in this half
 * @param powerBackAt the tick at which the cameras work again
 * @param spotted the last alarm of the half
 * @param removed players the room admin removed during the round
 */
record MuseumNight(
    MuseumNightSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    int half,
    Team sneakers,
    MuseumNightPhase phase,
    List<Figure> figures,
    List<Operator> operators,
    List<Camera> cameras,
    List<Picture> pictures,
    int tick,
    boolean powerCut,
    int powerBackAt,
    @Nullable Spotted spotted,
    Set<Nickname> removed,
    List<MuseumResult> results) {

  private static final int BETWEEN_GUARDS = 30;
  private static final WorldPlace GUARDS_START = new WorldPlace(360, 300);

  Team watchers() {
    return MuseumNightRules.otherThan(sneakers);
  }

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  boolean takesPart(Nickname player) {
    return !removed.contains(player)
        && teams.values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<Figure> figureOf(Nickname player) {
    return figures.stream().filter(figure -> figure.player().equals(player)).findFirst();
  }

  Optional<Operator> operatorOf(Nickname player) {
    return operators.stream().filter(operator -> operator.player().equals(player)).findFirst();
  }

  List<Figure> sneaking() {
    return figures.stream().filter(Figure::sneaks).toList();
  }

  List<Figure> guarding() {
    return figures.stream().filter(Figure::guards).toList();
  }

  int carriedBy(Nickname player) {
    return Math.toIntExact(
        pictures.stream().filter(picture -> player.equals(picture.carrier())).count());
  }

  int broughtOut() {
    return Math.toIntExact(pictures.stream().filter(Picture::out).count());
  }

  boolean hasPower() {
    return tick >= powerBackAt;
  }

  /** Whether every picture is out or nobody is left on one side. */
  boolean isDecided() {
    return broughtOut() == pictures.size()
        || sneaking().isEmpty()
        || (guarding().isEmpty() && operators.isEmpty());
  }

  /** The moment of the current tick on the time line of the round. */
  Instant now() {
    return switch (phase) {
      case MuseumNightPhase.Ready ready -> ready.timeLimit().start();
      case MuseumNightPhase.Playing playing ->
          MuseumNightRules.tickAfter(playing.timeLimit().start(), tick);
      case MuseumNightPhase.Result result -> result.timeLimit().start();
      case MuseumNightPhase.Over over -> Instant.EPOCH;
    };
  }

  static Figure guardAt(int index, Nickname player, Instant now) {
    int aside = (index + 1) / 2 * (index % 2 == 0 ? BETWEEN_GUARDS : -BETWEEN_GUARDS);
    return Figure.at(new WorldPlace(GUARDS_START.x() + aside, GUARDS_START.y()), player, true, now);
  }

  MuseumNight in(MuseumNightPhase next) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        next,
        figures,
        operators,
        cameras,
        pictures,
        tick,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        results);
  }

  MuseumNight atTick(int next) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        operators,
        cameras,
        pictures,
        next,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        results);
  }

  MuseumNight withFigures(List<Figure> next) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        next,
        operators,
        cameras,
        pictures,
        tick,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        results);
  }

  MuseumNight withOperators(List<Operator> next) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        next,
        cameras,
        pictures,
        tick,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        results);
  }

  MuseumNight withCameras(List<Camera> next) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        operators,
        next,
        pictures,
        tick,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        results);
  }

  MuseumNight withPictures(UnaryOperator<Picture> change) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        operators,
        cameras,
        pictures.stream().map(change).toList(),
        tick,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        results);
  }

  MuseumNight withoutPower() {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        operators,
        cameras,
        pictures,
        tick,
        true,
        tick + MuseumNightRules.POWER_CUT_TICKS,
        spotted,
        removed,
        results);
  }

  MuseumNight withAlarm(Spotted next) {
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        operators,
        cameras,
        pictures,
        tick,
        powerCut,
        powerBackAt,
        next,
        removed,
        results);
  }

  MuseumNight withFigure(Nickname player, UnaryOperator<Figure> change) {
    return withFigures(
        figures.stream()
            .map(figure -> figure.player().equals(player) ? change.apply(figure) : figure)
            .toList());
  }

  MuseumNight withOperator(Nickname player, UnaryOperator<Operator> change) {
    return withOperators(
        operators.stream()
            .map(operator -> operator.player().equals(player) ? change.apply(operator) : operator)
            .toList());
  }

  /** Hangs up again what this player carries. */
  MuseumNight withPicturesBackFrom(Nickname player) {
    return withPictures(
        picture -> player.equals(picture.carrier()) ? Picture.at(picture.place()) : picture);
  }

  /** Without a guard left, somebody gets up from the cameras. */
  MuseumNight without(Nickname player, Instant at) {
    Set<Nickname> gone =
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet());
    MuseumNight left =
        new MuseumNight(
            settings,
            teams,
            seed,
            half,
            sneakers,
            phase,
            figures.stream().filter(figure -> !figure.player().equals(player)).toList(),
            operators.stream().filter(operator -> !operator.player().equals(player)).toList(),
            cameras,
            withPicturesBackFrom(player).pictures(),
            tick,
            powerCut,
            powerBackAt,
            spotted,
            gone,
            results);
    if (!left.guarding().isEmpty() || left.operators().isEmpty()) {
      return left;
    }
    Nickname risen = left.operators().getFirst().player();
    return left.withOperators(left.operators().stream().skip(1).toList())
        .withFigures(
            Stream.concat(left.figures().stream(), Stream.of(guardAt(0, risen, at))).toList());
  }

  MuseumNight withResult(MuseumNightPhase.Result phase, MuseumResult result) {
    List<MuseumResult> all = new ArrayList<>(results);
    all.add(result);
    return new MuseumNight(
        settings,
        teams,
        seed,
        half,
        sneakers,
        phase,
        figures,
        operators,
        cameras,
        pictures,
        tick,
        powerCut,
        powerBackAt,
        spotted,
        removed,
        List.copyOf(all));
  }
}

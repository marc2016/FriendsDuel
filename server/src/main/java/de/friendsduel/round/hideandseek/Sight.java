package de.friendsduel.round.hideandseek;

import de.friendsduel.round.walking.WorldPlace;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

/**
 * Decides who gets to know which figure and which thing. Everything that leaves the server about
 * hiding places goes through here, so that nobody can read a hiding place out of the messages.
 */
final class Sight {

  private static final Comparator<Thing> BY_PLACE =
      Comparator.comparingInt(Thing::y).thenComparingInt(Thing::x).thenComparing(Thing::kind);

  private Sight() {}

  /** What everybody may know while the seekers are on their way, the TV included. */
  static List<HideAndSeekFigure> publicFigures(HideAndSeek round) {
    return round.figures().stream()
        .filter(figure -> !figure.hides() || (figure.costume() == null && isLit(round, figure)))
        .map(figure -> viewOf(round, figure, false))
        .toList();
  }

  /**
   * The things in the light. A costume is told as the thing it shows, on whole pixels like the real
   * ones, and the order follows the places, so that nothing tells the two apart.
   */
  static List<Thing> publicThings(HideAndSeek round) {
    Stream<Thing> costumes =
        round.figures().stream()
            .filter(figure -> figure.hides() && figure.costume() != null)
            .map(figure ->
                new Thing(
                    figure.costume(),
                    Math.toIntExact(Math.round(figure.walker().x())),
                    Math.toIntExact(Math.round(figure.walker().y()))));
    return Stream.concat(round.things().stream(), costumes)
        .filter(thing -> isLit(round, thing.x(), thing.y()))
        .sorted(BY_PLACE)
        .toList();
  }

  /** What only the hiding team may know: where its own players are. */
  static List<HideAndSeekFigure> hiddenFigures(HideAndSeek round) {
    return round.hidden().stream().map(figure -> viewOf(round, figure, true)).toList();
  }

  static List<HideAndSeekFigure> allFigures(HideAndSeek round) {
    return round.figures().stream().map(figure -> viewOf(round, figure, true)).toList();
  }

  /** Hiders who run without a costume are heard in the dark too. */
  static List<WorldPlace> rustles(HideAndSeek round) {
    if (round.tick() % HideAndSeekRules.RUSTLE_TICKS != 0) {
      return List.of();
    }
    return round.figures().stream()
        .filter(figure ->
            figure.hides()
                && figure.costume() == null
                && figure.movedAt() > 0
                && round.tick() - figure.movedAt() < HideAndSeekRules.RUSTLE_TICKS)
        .map(Sight::placeOf)
        .toList();
  }

  static List<WorldPlace> giggles(HideAndSeek round) {
    return round.tick() % HideAndSeekRules.GIGGLE_TICKS != 0
        ? List.of()
        : round.figures().stream().filter(Figure::hides).map(Sight::placeOf).toList();
  }

  private static WorldPlace placeOf(Figure figure) {
    return new WorldPlace(
        Math.toIntExact(Math.round(figure.walker().x())),
        Math.toIntExact(Math.round(figure.walker().y())));
  }

  private static boolean isLit(HideAndSeek round, Figure figure) {
    return isLit(round, figure.walker().x(), figure.walker().y());
  }

  private static boolean isLit(HideAndSeek round, double x, double y) {
    return round.seeking().stream().anyMatch(seeker -> Torch.lights(seeker, round.tick(), x, y));
  }

  private static HideAndSeekFigure viewOf(HideAndSeek round, Figure figure, boolean withCostume) {
    boolean still = round.tick() - figure.movedAt() >= HideAndSeekRules.TICKS_UNTIL_DUCKED;
    return new HideAndSeekFigure(
        figure.player().value(),
        figure.seeks(),
        figure.walker().x(),
        figure.walker().y(),
        figure.lookX(),
        figure.lookY(),
        figure.step(),
        withCostume ? figure.costume() : null,
        figure.hides() && figure.costume() == null && still,
        figure.seeks() && !figure.hasLight(round.tick()),
        figure.found());
  }
}

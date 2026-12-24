package de.friendsduel.round.pixelrace;

import java.util.List;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/**
 * Where everything is after a tick, the same for everybody. The devices drive on from here by
 * themselves until the next picture, so it holds all that {@link Car} needs.
 *
 * @param time the moment in milliseconds, on the time line of the round
 * @param boxesGone the numbers of the boxes that are missing now
 */
public record RacePicture(
    long time, int tick, List<SeenCar> cars, List<SeenTrap> traps, List<Integer> boxesGone) {

  /**
   * @param number which driver of the view it is
   * @param steeredFor the tick named by the last steering that arrived
   * @param margin how many ticks before its time that came
   * @param turbo for how many more ticks; {@code slip} and {@code spin} likewise
   * @param place the place at the moment, from 1
   * @param finished whether the car is in the finish
   */
  public record SeenCar(
      int number,
      double x,
      double y,
      double heading,
      double speed,
      double turn,
      double progress,
      int steer,
      int steeredFor,
      int margin,
      int turbo,
      int slip,
      int spin,
      boolean bubble,
      @Nullable Extra extra,
      int place,
      boolean finished) {}

  public record SeenTrap(int id, Extra kind, double x, double y) {}

  static RacePicture of(PixelRace race) {
    List<Integer> places = race.ranking().stream().map(Racer::number).toList();
    return new RacePicture(
        race.now().toEpochMilli(),
        race.tick(),
        race.racers().stream()
            .map(racer -> seen(racer, places.indexOf(racer.number()) + 1))
            .toList(),
        race.traps().stream()
            .map(trap ->
                new SeenTrap(trap.id(), trap.kind(), rounded(trap.x(), 10), rounded(trap.y(), 10)))
            .toList(),
        IntStream.range(0, race.boxesBack().size())
            .filter(box -> race.boxesBack().get(box) > race.tick())
            .boxed()
            .toList());
  }

  private static SeenCar seen(Racer racer, int place) {
    Car car = racer.car();
    return new SeenCar(
        racer.number(),
        rounded(car.x(), 100),
        rounded(car.y(), 100),
        rounded(car.heading(), 1000),
        rounded(car.speed(), 100),
        rounded(car.turn(), 1000),
        rounded(car.progress(), 100),
        racer.steer(),
        racer.steeredFor(),
        racer.margin(),
        racer.turbo(),
        racer.slip(),
        racer.spin(),
        racer.bubble(),
        racer.extra(),
        place,
        !racer.isRacing());
  }

  private static double rounded(double value, int parts) {
    return Math.round(value * parts) / (double) parts;
  }
}

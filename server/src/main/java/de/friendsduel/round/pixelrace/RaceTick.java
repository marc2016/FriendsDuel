package de.friendsduel.round.pixelrace;

import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.pixelrace.PixelRaceEffect.CarFinished;
import de.friendsduel.round.pixelrace.PixelRaceEffect.CarHit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.SplittableRandom;

/**
 * One tick of the race: driving, pushing, traps, boxes and the finish.
 *
 * @param effects the show moments of the tick
 */
record RaceTick(PixelRace race, List<RoundEffect> effects) {

  static RaceTick of(PixelRace before) {
    int tick = before.tick() + 1;
    Road road = before.road();
    List<RoundEffect> effects = new ArrayList<>();
    List<Racer> racers = new ArrayList<>(driven(before, road));
    List<Trap> traps =
        new ArrayList<>(before.traps().stream().filter(trap -> trap.until() > tick).toList());
    List<Integer> boxes = new ArrayList<>(before.boxesBack());
    List<Spot> spots = road.boxSpots();
    List<Racer> ranking = before.ranking();

    for (int index = 0; index < racers.size(); index++) {
      Racer racer = racers.get(index);
      if (!racer.isRacing()) {
        continue;
      }
      Racer now = putBack(racer, road);
      now = trapped(now, traps, effects);
      if (now.extra() == null) {
        int box = boxAt(now.car(), spots, boxes, tick);
        if (box >= 0) {
          boxes.set(box, tick + RaceRules.BOX_GONE_TICKS);
          int place = ranking.stream().map(Racer::number).toList().indexOf(now.number());
          now = now.with(drawn(before, now, place, ranking.size()), tick);
        }
      }
      racers.set(index, now);
    }
    finish(racers, before.finish(), effects);
    return new RaceTick(
        before.after(tick, List.copyOf(racers), boxes, List.copyOf(traps)), effects);
  }

  private static List<Racer> driven(PixelRace race, Road road) {
    List<Racer> steered =
        race.racers().stream().map(racer -> racer.steeringAt(race.tick())).toList();
    List<Car> cars =
        Car.pushedApart(
            steered.stream()
                .filter(Racer::isRacing)
                .map(racer -> racer.car().step(racer.drive(), road))
                .toList());
    List<Racer> driven = new ArrayList<>();
    int next = 0;
    for (Racer racer : steered) {
      driven.add(racer.isRacing() ? racer.drivenTo(cars.get(next++)) : racer);
    }
    return driven;
  }

  private static Racer putBack(Racer racer, Road road) {
    Car car = racer.car();
    boolean lost = road.nearest(car.x(), car.y(), car.progress()).distance() > RaceRules.LOST;
    return lost ? racer.at(Car.onRoad(road, car.progress(), 0)) : racer;
  }

  private static Racer trapped(Racer racer, List<Trap> traps, List<RoundEffect> effects) {
    if (racer.safe() > 0) {
      return racer;
    }
    for (Trap trap : traps) {
      if (new Spot(trap.x(), trap.y()).distanceTo(racer.car().x(), racer.car().y())
          < trap.radius()) {
        if (trap.kind() == Extra.BANANE) {
          traps.remove(trap);
        }
        effects.add(
            new ForEveryone(new CarHit(racer.player().value(), trap.kind(), racer.bubble())));
        return racer.hitBy(trap.kind());
      }
    }
    return racer;
  }

  private static int boxAt(Car car, List<Spot> spots, List<Integer> boxes, int tick) {
    for (int box = 0; box < spots.size(); box++) {
      if (boxes.get(box) <= tick
          && spots.get(box).distanceTo(car.x(), car.y()) < RaceRules.BOX_RADIUS) {
        return box;
      }
    }
    return -1;
  }

  /** The further back, the more often a turbo; in front rather something to defend with. */
  private static Extra drawn(PixelRace race, Racer racer, int place, int cars) {
    double back = cars < 2 ? 0.5 : place / (cars - 1.0);
    double trap = 3 - 2 * back;
    double turbo = 1 + 5 * back;
    double bubble = 2;
    double chance =
        new SplittableRandom(race.seed() * 31 + race.tick() * 64L + racer.number()).nextDouble()
            * (2 * trap + turbo + bubble);
    if (chance < trap) {
      return Extra.OEL;
    }
    if (chance < 2 * trap) {
      return Extra.BANANE;
    }
    return chance < 2 * trap + turbo ? Extra.TURBO : Extra.BLASE;
  }

  private static void finish(List<Racer> racers, int finish, List<RoundEffect> effects) {
    int place = (int) racers.stream().filter(racer -> !racer.isRacing()).count();
    List<Racer> arrived =
        racers.stream()
            .filter(racer -> racer.isRacing() && racer.car().progress() >= finish)
            .sorted(Comparator.comparingDouble((Racer racer) -> racer.car().progress()).reversed())
            .toList();
    for (Racer racer : arrived) {
      place++;
      racers.set(racers.indexOf(racer), racer.finishedAs(place));
      effects.add(new ForEveryone(new CarFinished(racer.player().value(), place)));
    }
  }
}

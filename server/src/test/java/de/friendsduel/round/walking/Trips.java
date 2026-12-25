package de.friendsduel.round.walking;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/** Walks through a world like the bots do, from anywhere to anywhere. */
public final class Trips {

  private static final int TRIPS = 3_000;
  private static final double THERE = 2;

  private Trips() {}

  /** The trips on which the walker got stuck, although there is a way. */
  public static List<String> withoutArrival(WorldMap map, Ways ways) {
    Random random = new Random(263);
    List<String> stuck = new ArrayList<>();
    for (int trip = 0; trip < TRIPS; trip++) {
      WorldPlace start = anyFreePlace(map, ways, random);
      WorldPlace goal = anyFreePlace(map, ways, random);
      double length = ways.length(start, goal);
      if (length < Double.MAX_VALUE) {
        Walker end = walked(new Walker(start.x(), start.y()), goal, length, map, ways);
        if (Math.hypot(goal.x() - end.x(), goal.y() - end.y()) > THERE) {
          stuck.add("%s to %s ended at %s".formatted(start, goal, end));
        }
      }
    }
    return stuck;
  }

  private static Walker walked(
      Walker start, WorldPlace goal, double length, WorldMap map, Ways ways) {
    Walker walker = start;
    int steps = (int) (length / Walker.STEP * 1.2) + 20;
    for (int step = 0; step < steps; step++) {
      WorldPlace next = ways.next(walker, goal);
      double byX = next.x() - walker.x();
      double byY = next.y() - walker.y();
      double way = Math.max(Math.hypot(byX, byY), Walker.STEP);
      walker =
          walker.step(
              (int) Math.round(byX / way * Walker.FULL_SPEED),
              (int) Math.round(byY / way * Walker.FULL_SPEED),
              1,
              map);
    }
    return walker;
  }

  private static WorldPlace anyFreePlace(WorldMap map, Ways ways, Random random) {
    while (true) {
      var place = ways.freePlaceAt(random.nextInt(map.width()), random.nextInt(map.height()));
      if (place.isPresent()) {
        return place.get();
      }
    }
  }
}

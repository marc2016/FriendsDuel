package de.friendsduel.round.hideandseek;

import de.friendsduel.round.walking.WorldEdge;
import de.friendsduel.round.walking.WorldMap;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/** Puts barrels, crates, bushes and hay in new places in every half. */
final class ThingPlaces {

  private static final int FROM_EACH_OTHER = 62;
  private static final int FROM_THE_START = 70;
  private static final int FROM_BLOCKS = 24;
  private static final int FROM_THE_EDGE = 34;
  private static final int MOST_TRIES = 4_000;

  private ThingPlaces() {}

  static List<Thing> in(WorldMap map, long seed) {
    WorldEdge edge = map.edge();
    int width = map.width() - edge.left() - edge.right();
    int height = map.height() - edge.top() - edge.bottom();
    int wanted =
        Math.toIntExact(
            Math.round(
                (double) HideAndSeekRules.THINGS_IN_THE_WHOLE_WORLD
                    * width
                    * height
                    / (map.width() * map.height())));
    Random random = new Random(seed);
    List<Thing> things = new ArrayList<>();
    for (int tries = 0; things.size() < wanted && tries < MOST_TRIES; tries++) {
      int x = edge.left() + FROM_THE_EDGE + random.nextInt(width - 2 * FROM_THE_EDGE);
      int y = edge.top() + FROM_THE_EDGE + random.nextInt(height - 2 * FROM_THE_EDGE);
      if (isFree(x, y, things, map)) {
        Costume kind = Costume.values()[things.size() % Costume.values().length];
        things.add(new Thing(kind, x, y));
      }
    }
    return List.copyOf(things);
  }

  private static boolean isFree(int x, int y, List<Thing> things, WorldMap map) {
    return Math.hypot(x - map.start().x(), y - map.start().y()) >= FROM_THE_START
        && things.stream()
            .allMatch(thing -> Math.hypot(x - thing.x(), y - thing.y()) >= FROM_EACH_OTHER)
        && map.blocks().stream().noneMatch(block -> block.isWithin(FROM_BLOCKS, x, y));
  }
}

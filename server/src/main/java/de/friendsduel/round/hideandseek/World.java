package de.friendsduel.round.hideandseek;

import de.friendsduel.round.walking.Ways;
import de.friendsduel.round.walking.WorldEdge;
import de.friendsduel.round.walking.WorldMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** The world of hide-and-seek and the ways of the bots through each open part of it. */
final class World {

  static final WorldMap MAP = WorldMap.read("/world/world.json");

  private static final Map<WorldEdge, Ways> WAYS_BY_EDGE = new ConcurrentHashMap<>();

  private World() {}

  static Ways waysIn(WorldMap map) {
    return WAYS_BY_EDGE.computeIfAbsent(map.edge(), edge -> new Ways(map));
  }
}

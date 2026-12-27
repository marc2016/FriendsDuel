package de.friendsduel.round.islandduel;

import java.util.EnumMap;
import java.util.Map;

/** What a team can build, with its price and the victory points it brings. */
public enum IslandBuilding {
  ROAD(0, Map.of(IslandResource.WOOD, 1, IslandResource.CLAY, 1)),
  VILLAGE(1, Map.of(IslandResource.WOOD, 1, IslandResource.CLAY, 1, IslandResource.GRAIN, 1)),
  CASTLE(2, Map.of(IslandResource.GRAIN, 2, IslandResource.STONE, 2));

  private final int points;
  private final Map<IslandResource, Integer> price;

  IslandBuilding(int points, Map<IslandResource, Integer> price) {
    this.points = points;
    this.price = new EnumMap<>(price);
  }

  int points() {
    return points;
  }

  int costs(IslandResource resource) {
    return price.getOrDefault(resource, 0);
  }

  Map<IslandResource, Integer> price() {
    return Map.copyOf(price);
  }
}

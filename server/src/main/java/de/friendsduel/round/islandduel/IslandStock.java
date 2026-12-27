package de.friendsduel.round.islandduel;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

/** What a team has in store; both teams may see it. */
public record IslandStock(int wood, int clay, int grain, int stone) {

  static final IslandStock EMPTY = new IslandStock(0, 0, 0, 0);

  int of(IslandResource resource) {
    return switch (resource) {
      case WOOD -> wood;
      case CLAY -> clay;
      case GRAIN -> grain;
      case STONE -> stone;
    };
  }

  IslandStock plus(IslandResource resource, int count) {
    return switch (resource) {
      case WOOD -> new IslandStock(wood + count, clay, grain, stone);
      case CLAY -> new IslandStock(wood, clay + count, grain, stone);
      case GRAIN -> new IslandStock(wood, clay, grain + count, stone);
      case STONE -> new IslandStock(wood, clay, grain, stone + count);
    };
  }

  IslandStock plus(IslandStock other) {
    return new IslandStock(
        wood + other.wood, clay + other.clay, grain + other.grain, stone + other.stone);
  }

  int sum() {
    return wood + clay + grain + stone;
  }

  boolean pays(IslandBuilding building) {
    return Arrays.stream(IslandResource.values())
        .allMatch(resource -> of(resource) >= building.costs(resource));
  }

  IslandStock without(IslandBuilding building) {
    IslandStock left = this;
    for (IslandResource resource : IslandResource.values()) {
      left = left.plus(resource, -building.costs(resource));
    }
    return left;
  }

  boolean canSwap(IslandResource given) {
    return of(given) >= IslandRules.SWAP;
  }

  IslandStock swapped(IslandResource given, IslandResource taken) {
    return plus(given, -IslandRules.SWAP).plus(taken, 1);
  }

  /** What there is least of, the first in the order of the resources if several are level. */
  IslandResource scarcest() {
    return Arrays.stream(IslandResource.values())
        .min(Comparator.comparingInt(this::of))
        .orElseThrow();
  }

  /** The kinds the team still lacks for the building, each as often as it lacks it. */
  List<IslandResource> lacksFor(IslandBuilding building) {
    List<IslandResource> lacking = new ArrayList<>();
    for (IslandResource resource : IslandResource.values()) {
      for (int have = of(resource); have < building.costs(resource); have += 1) {
        lacking.add(resource);
      }
    }
    return lacking;
  }
}

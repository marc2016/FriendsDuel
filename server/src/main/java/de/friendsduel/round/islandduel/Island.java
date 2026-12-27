package de.friendsduel.round.islandduel;

import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * The island with all that stands on it, and the rules of where something may stand.
 *
 * @param longRoad the team that holds the points for the longest road, if any
 */
record Island(
    List<IslandField> fields,
    List<IslandHouse> houses,
    List<IslandBuiltRoad> roads,
    @Nullable Team longRoad) {

  static Island of(List<IslandField> fields) {
    return new Island(fields, List.of(), List.of(), null);
  }

  Optional<IslandHouse> houseAt(int corner) {
    return houses.stream().filter(house -> house.corner() == corner).findFirst();
  }

  Stream<IslandHouse> housesOf(Team team) {
    return houses.stream().filter(house -> house.team() == team);
  }

  List<IslandRoad> roadsOf(Team team) {
    return roads.stream().filter(built -> built.team() == team).map(IslandBuiltRoad::road).toList();
  }

  /** Whether neither the corner nor one next to it is taken: villages keep their distance. */
  boolean isFree(int corner) {
    return houseAt(corner).isEmpty()
        && IslandMap.neighboursOf(corner).stream().allMatch(next -> houseAt(next).isEmpty());
  }

  /** The corners for a village at the start, where no road is needed. */
  List<Integer> freeCorners() {
    return IslandMap.corners().stream().filter(this::isFree).toList();
  }

  /** The free corners that a road of the team leads to. */
  List<Integer> villagePlaces(Team team) {
    List<IslandRoad> own = roadsOf(team);
    return freeCorners().stream()
        .filter(corner -> own.stream().anyMatch(road -> road.touches(corner)))
        .toList();
  }

  List<Integer> castlePlaces(Team team) {
    return housesOf(team).filter(house -> !house.castle()).map(IslandHouse::corner).toList();
  }

  /** Every way that goes on from an own house or road, but not past a house of the other team. */
  List<IslandRoad> roadPlaces(Team team) {
    List<IslandRoad> own = roadsOf(team);
    return IslandMap.roads().stream()
        .filter(way -> roads.stream().noneMatch(built -> built.road().equals(way)))
        .filter(way -> goesOnFrom(way.from(), team, own) || goesOnFrom(way.to(), team, own))
        .toList();
  }

  private boolean goesOnFrom(int corner, Team team, List<IslandRoad> own) {
    return houseAt(corner)
        .map(house -> house.team() == team)
        .orElseGet(() -> own.stream().anyMatch(road -> road.touches(corner)));
  }

  Island withVillage(int corner, Team team) {
    List<IslandHouse> next =
        Stream.concat(houses.stream(), Stream.of(new IslandHouse(corner, team, false))).toList();
    // A new village can cut a road of the other team.
    return new Island(fields, next, roads, longRoad).withLongRoadCounted();
  }

  Island withCastle(int corner) {
    List<IslandHouse> next =
        houses.stream()
            .map(house ->
                house.corner() == corner ? new IslandHouse(corner, house.team(), true) : house)
            .toList();
    return new Island(fields, next, roads, longRoad);
  }

  Island withRoad(IslandRoad road, Team team) {
    List<IslandBuiltRoad> next =
        Stream.concat(roads.stream(), Stream.of(new IslandBuiltRoad(road, team))).toList();
    return new Island(fields, houses, next, longRoad).withLongRoadCounted();
  }

  /** Who has the longest road keeps it until the other team has a longer one. */
  private Island withLongRoadCounted() {
    int red = longestRoadOf(Team.RED);
    int blue = longestRoadOf(Team.BLUE);
    Team holder;
    if (Math.max(red, blue) < IslandRules.SHORTEST_LONG_ROAD) {
      holder = null;
    } else if (red == blue) {
      holder = longRoad;
    } else {
      holder = red > blue ? Team.RED : Team.BLUE;
    }
    return new Island(fields, houses, roads, holder);
  }

  /** The most roads in one line, each counted once; a house of the other team cuts the line. */
  int longestRoadOf(Team team) {
    List<IslandRoad> own = roadsOf(team);
    return own.stream()
        .flatMap(road -> Stream.of(road.from(), road.to()))
        .distinct()
        .mapToInt(corner -> longestFrom(corner, team, own, new HashSet<>()))
        .max()
        .orElse(0);
  }

  private int longestFrom(int corner, Team team, List<IslandRoad> own, Set<IslandRoad> used) {
    if (!used.isEmpty() && houseAt(corner).filter(house -> house.team() != team).isPresent()) {
      return used.size();
    }
    int longest = used.size();
    for (IslandRoad road : own) {
      if (road.touches(corner) && used.add(road)) {
        longest = Math.max(longest, longestFrom(road.otherEnd(corner), team, own, used));
        used.remove(road);
      }
    }
    return longest;
  }

  int pointsOf(Team team) {
    return housesOf(team).mapToInt(IslandHouse::points).sum()
        + (longRoad == team ? IslandRules.LONG_ROAD_POINTS : 0);
  }

  /** What the dice bring each team from the fields its houses stand at. */
  Map<Team, IslandStock> yieldsOf(IslandDice dice) {
    Map<Team, IslandStock> yields = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      yields.put(team, IslandStock.EMPTY);
    }
    for (IslandHouse house : houses) {
      for (int index : IslandMap.fieldsAt(house.corner())) {
        IslandField field = fields.get(index);
        int count = dice.times(field.number()) * house.yield();
        yields.computeIfPresent(house.team(), (team, stock) -> stock.plus(field.resource(), count));
      }
    }
    return yields;
  }
}

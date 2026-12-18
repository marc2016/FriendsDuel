package de.friendsduel.round.towerdefense;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.OptionalInt;
import java.util.Set;

/**
 * The ways of the monsters on a field: the distance of every place to the goal over places without
 * a building, steps up, down, left and right. Places are numbered from 0, row by row from the top
 * left.
 */
final class Paths {

  static final int UNREACHABLE = -1;

  private final int width;
  private final int[] distance;

  private Paths(int width, int[] distance) {
    this.width = width;
    this.distance = distance;
  }

  static int gate(int width) {
    return width / 2;
  }

  static int goal(int width) {
    return (TowerDefenseRules.ROWS - 1) * width + width / 2;
  }

  static int places(int width) {
    return TowerDefenseRules.ROWS * width;
  }

  static Paths of(int width, Set<Integer> blocked) {
    int[] distance = new int[places(width)];
    Arrays.fill(distance, UNREACHABLE);
    int goal = goal(width);
    distance[goal] = 0;
    ArrayDeque<Integer> queue = new ArrayDeque<>(List.of(goal));
    while (!queue.isEmpty()) {
      int place = queue.removeFirst();
      for (int next : neighbours(width, place)) {
        if (distance[next] == UNREACHABLE && !blocked.contains(next)) {
          distance[next] = distance[place] + 1;
          queue.addLast(next);
        }
      }
    }
    return new Paths(width, distance);
  }

  /** The neighbours of a place in the order a monster prefers them: down, left, right, up. */
  private static List<Integer> neighbours(int width, int place) {
    int row = place / width;
    int column = place % width;
    List<Integer> found = new ArrayList<>(4);
    if (row < TowerDefenseRules.ROWS - 1) {
      found.add(place + width);
    }
    if (column > 0) {
      found.add(place - 1);
    }
    if (column < width - 1) {
      found.add(place + 1);
    }
    if (row > 0) {
      found.add(place - width);
    }
    return found;
  }

  int distance(int place) {
    return distance[place];
  }

  boolean reachesGoal(int place) {
    return distance[place] != UNREACHABLE;
  }

  boolean open(Collection<Integer> monsterPlaces) {
    return reachesGoal(gate(width)) && monsterPlaces.stream().allMatch(this::reachesGoal);
  }

  /** The next place on the way to the goal, empty on the goal itself or without a way. */
  OptionalInt nextStep(int place) {
    int here = distance[place];
    if (here <= 0) {
      return OptionalInt.empty();
    }
    return neighbours(width, place).stream()
        .filter(next -> distance[next] == here - 1)
        .mapToInt(Integer::intValue)
        .findFirst();
  }

  /** The way from a place to the goal, both included; empty without a way. */
  List<Integer> wayFrom(int place) {
    if (!reachesGoal(place)) {
      return List.of();
    }
    List<Integer> way = new ArrayList<>();
    way.add(place);
    OptionalInt next = nextStep(place);
    while (next.isPresent()) {
      way.add(next.getAsInt());
      next = nextStep(next.getAsInt());
    }
    return way;
  }

  static boolean inRange(int width, int cannon, int place) {
    return Math.abs(cannon / width - place / width) <= TowerDefenseRules.CANNON_RANGE
        && Math.abs(cannon % width - place % width) <= TowerDefenseRules.CANNON_RANGE;
  }
}

package de.friendsduel.round.islandduel;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

/**
 * The shape of the island: five rows of three and four hexagons in turn, standing on a corner.
 * Places are counted in half widths of a hexagon to the right and in quarters of its height
 * downwards. A corner is named by {@code 10 * y + x}, so that a device knows where it is without a
 * table.
 */
final class IslandMap {

  private static final int[] ROWS = {3, 4, 3, 4, 3};
  private static final int[][] CORNERS_OF_A_FIELD = {
    {0, -2}, {1, -1}, {1, 1}, {0, 2}, {-1, 1}, {-1, -1}
  };

  /** The middle of a field. */
  record Middle(int x, int y) {}

  static final List<Middle> FIELDS = fields();

  /** The fields around every corner, by their place in {@link #FIELDS}. */
  private static final Map<Integer, Set<Integer>> FIELDS_AT = new TreeMap<>();

  private static final Map<Integer, Set<Integer>> NEIGHBOURS = new TreeMap<>();

  static {
    for (int field = 0; field < FIELDS.size(); field += 1) {
      List<Integer> corners = cornersOf(field);
      for (int index = 0; index < corners.size(); index += 1) {
        int corner = corners.get(index);
        int next = corners.get((index + 1) % corners.size());
        FIELDS_AT.computeIfAbsent(corner, any -> new TreeSet<>()).add(field);
        NEIGHBOURS.computeIfAbsent(corner, any -> new TreeSet<>()).add(next);
        NEIGHBOURS.computeIfAbsent(next, any -> new TreeSet<>()).add(corner);
      }
    }
  }

  private IslandMap() {}

  private static List<Middle> fields() {
    List<Middle> fields = new ArrayList<>();
    for (int row = 0; row < ROWS.length; row += 1) {
      int first = ROWS[row] == 4 ? 1 : 2;
      for (int column = 0; column < ROWS[row]; column += 1) {
        fields.add(new Middle(first + 2 * column, 2 + 3 * row));
      }
    }
    return List.copyOf(fields);
  }

  static List<Integer> cornersOf(int field) {
    Middle middle = FIELDS.get(field);
    List<Integer> corners = new ArrayList<>();
    for (int[] step : CORNERS_OF_A_FIELD) {
      corners.add(10 * (middle.y() + step[1]) + middle.x() + step[0]);
    }
    return corners;
  }

  static Collection<Integer> corners() {
    return NEIGHBOURS.keySet();
  }

  static Set<Integer> fieldsAt(int corner) {
    return FIELDS_AT.getOrDefault(corner, Set.of());
  }

  static Set<Integer> neighboursOf(int corner) {
    return NEIGHBOURS.getOrDefault(corner, Set.of());
  }

  static List<IslandRoad> roads() {
    return NEIGHBOURS.entrySet().stream()
        .flatMap(entry ->
            entry.getValue().stream()
                .filter(other -> other > entry.getKey())
                .map(other -> new IslandRoad(entry.getKey(), other)))
        .toList();
  }

  static List<IslandRoad> roadsAt(int corner) {
    return neighboursOf(corner).stream().map(other -> IslandRoad.between(corner, other)).toList();
  }

  static boolean touch(int field, int other) {
    return cornersOf(field).stream().filter(cornersOf(other)::contains).count() > 1;
  }
}

package de.friendsduel.round.walking;

import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.PriorityQueue;

/**
 * Finds the way of a bot around the blocks of the world, on a grid of small cells. The distances to
 * a goal are kept for a while, because a bot asks for the same way twenty times a second.
 */
public final class Ways {

  private static final int CELL = 12;
  private static final int STRAIGHT = 10;
  private static final int DIAGONAL = 14;
  private static final int UNREACHABLE = Integer.MAX_VALUE;
  private static final int BETWEEN_CHECKS = 2;
  private static final int CELLS_AHEAD = 6;
  private static final int MOST_GOALS_KEPT = 200;

  // A walker stands up to a rounding error beside the middle of a cell. Without this gap to the
  // blocks it would catch on their corners.
  private static final int GAP = 1;

  private final int columns;
  private final int rows;
  private final boolean[] free;
  private final WorldMap map;
  private final Map<Integer, int[]> distancesByGoal =
      Collections.synchronizedMap(
          new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, int[]> eldest) {
              return size() > MOST_GOALS_KEPT;
            }
          });

  public Ways(WorldMap map) {
    this.map = map;
    columns = map.width() / CELL;
    rows = map.height() / CELL;
    free = new boolean[columns * rows];
    for (int cell = 0; cell < free.length; cell++) {
      free[cell] = canStandAt(middleX(cell), middleY(cell), GAP);
    }
  }

  private boolean canStandAt(double x, double y, int gap) {
    WorldEdge edge = map.edge();
    double left = x - Walker.HALF_WIDTH - gap;
    double right = x + Walker.HALF_WIDTH + gap;
    double top = y - Walker.DEPTH - gap;
    double bottom = y + gap;
    return x - Walker.HALF_WIDTH >= edge.left()
        && x + Walker.HALF_WIDTH <= map.width() - edge.right()
        && y - Walker.DEPTH >= edge.top()
        && y <= map.height() - edge.bottom()
        && map.blocks().stream()
            .noneMatch(block ->
                right > block.x()
                    && left < block.x() + block.width()
                    && bottom > block.y()
                    && top < block.y() + block.height());
  }

  /** The middle of the cell around this place, if a figure can stand there. */
  public Optional<WorldPlace> freePlaceAt(int x, int y) {
    int cell = cellAt(x, y);
    return free[cell]
        ? Optional.of(new WorldPlace(middleX(cell), middleY(cell)))
        : Optional.empty();
  }

  /** The next place to walk straight to on the way to the goal; the goal itself once it is near. */
  public WorldPlace next(Walker from, WorldPlace goal) {
    int goalCell = freeCellNear(goal.x(), goal.y());
    int cell = freeCellNear(from.x(), from.y());
    int[] distances = distancesTo(goalCell);
    if (cell == goalCell || distances[cell] == UNREACHABLE) {
      return goal;
    }
    // From the middle of its own cell a walker reaches every cell next to it.
    int best = cell;
    int ahead = cell;
    for (int count = 0; count < CELLS_AHEAD && ahead != goalCell; count++) {
      ahead = closerThan(ahead, distances);
      if (!isStraightWayFree(from, ahead)) {
        break;
      }
      best = ahead;
    }
    return new WorldPlace(middleX(best), middleY(best));
  }

  /** The length of the way in pixels, or a very large number when there is none. */
  public double length(WorldPlace from, WorldPlace goal) {
    int distance = distancesTo(freeCellNear(goal.x(), goal.y()))[freeCellNear(from.x(), from.y())];
    return distance == UNREACHABLE ? Double.MAX_VALUE : (double) distance * CELL / STRAIGHT;
  }

  private int[] distancesTo(int goal) {
    return distancesByGoal.computeIfAbsent(goal, this::measuredTo);
  }

  private int[] measuredTo(int goal) {
    record Reached(int cell, int distance) {}

    int[] distances = new int[free.length];
    Arrays.fill(distances, UNREACHABLE);
    distances[goal] = 0;
    PriorityQueue<Reached> open = new PriorityQueue<>(Comparator.comparingInt(Reached::distance));
    open.add(new Reached(goal, 0));
    while (!open.isEmpty()) {
      Reached reached = open.remove();
      if (reached.distance() > distances[reached.cell()]) {
        continue;
      }
      for (int down = -1; down <= 1; down++) {
        for (int right = -1; right <= 1; right++) {
          if (canGo(reached.cell(), right, down)) {
            int neighbour = reached.cell() + down * columns + right;
            int distance = reached.distance() + (right == 0 || down == 0 ? STRAIGHT : DIAGONAL);
            if (distance < distances[neighbour]) {
              distances[neighbour] = distance;
              open.add(new Reached(neighbour, distance));
            }
          }
        }
      }
    }
    return distances;
  }

  private int closerThan(int cell, int[] distances) {
    int best = cell;
    for (int down = -1; down <= 1; down++) {
      for (int right = -1; right <= 1; right++) {
        if (canGo(cell, right, down)) {
          int neighbour = cell + down * columns + right;
          if (distances[neighbour] < distances[best]) {
            best = neighbour;
          }
        }
      }
    }
    return best;
  }

  /** Never cuts the corner of a block. */
  private boolean canGo(int cell, int right, int down) {
    return (right != 0 || down != 0)
        && isFreeCell(cell, right, down)
        && isFreeCell(cell, right, 0)
        && isFreeCell(cell, 0, down);
  }

  private boolean isFreeCell(int cell, int right, int down) {
    int column = cell % columns + right;
    int row = cell / columns + down;
    return column >= 0
        && column < columns
        && row >= 0
        && row < rows
        && free[row * columns + column];
  }

  private boolean isStraightWayFree(Walker from, int cell) {
    double byX = middleX(cell) - from.x();
    double byY = middleY(cell) - from.y();
    int parts = (int) Math.ceil(Math.hypot(byX, byY) / BETWEEN_CHECKS);
    for (int part = 1; part < parts; part++) {
      if (!canStandAt(from.x() + byX * part / parts, from.y() + byY * part / parts, 0)) {
        return false;
      }
    }
    return true;
  }

  private int freeCellNear(double x, double y) {
    int nearest = cellAt(x, y);
    if (free[nearest]) {
      return nearest;
    }
    int around = nearest;
    for (int radius = 1; radius < columns; radius++) {
      double shortest = Double.MAX_VALUE;
      for (int down = -radius; down <= radius; down++) {
        for (int right = -radius; right <= radius; right++) {
          int cell = around + down * columns + right;
          if (isFreeCell(around, right, down)
              && Math.hypot(middleX(cell) - x, middleY(cell) - y) < shortest) {
            shortest = Math.hypot(middleX(cell) - x, middleY(cell) - y);
            nearest = cell;
          }
        }
      }
      if (nearest != around) {
        return nearest;
      }
    }
    return nearest;
  }

  private int cellAt(double x, double y) {
    int column = Math.clamp((int) (x / CELL), 0, columns - 1);
    int row = Math.clamp((int) (y / CELL), 0, rows - 1);
    return row * columns + column;
  }

  private int middleX(int cell) {
    return cell % columns * CELL + CELL / 2;
  }

  private int middleY(int cell) {
    return cell / columns * CELL + CELL / 2;
  }
}

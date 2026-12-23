package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.RejectionException;
import java.util.Locale;

/** Where a snake heads. A phone sends it in lower case, such as {@code up}. */
public enum Direction {
  UP(0, -1),
  DOWN(0, 1),
  LEFT(-1, 0),
  RIGHT(1, 0);

  private final int columns;
  private final int rows;

  Direction(int columns, int rows) {
    this.columns = columns;
    this.rows = rows;
  }

  int columns() {
    return columns;
  }

  int rows() {
    return rows;
  }

  Direction opposite() {
    return switch (this) {
      case UP -> DOWN;
      case DOWN -> UP;
      case LEFT -> RIGHT;
      case RIGHT -> LEFT;
    };
  }

  static Direction of(String text) {
    try {
      return valueOf(String.valueOf(text).toUpperCase(Locale.ROOT));
    } catch (IllegalArgumentException unknown) {
      throw new RejectionException("Diese Richtung gibt es nicht.");
    }
  }
}

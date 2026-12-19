package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** The twelve fixed start places of a field, corners first, and who gets which. */
final class StartPlaces {

  /** A start place: the head and the direction towards the middle of the field. */
  record StartPlace(int column, int row, Direction direction) {

    /** The places of a snake of start length here, head first, on a field of this width. */
    List<Integer> cells(int width) {
      List<Integer> cells = new ArrayList<>();
      for (int part = 0; part < PixelSnakesRules.START_LENGTH; part++) {
        cells.add((row - part * direction.rows()) * width + column - part * direction.columns());
      }
      return List.copyOf(cells);
    }

    /** The places of the snake and the three in front of its head. */
    List<Integer> cellsAndAhead(int width) {
      List<Integer> all = new ArrayList<>(cells(width));
      for (int ahead = 1; ahead <= PixelSnakesRules.START_LENGTH; ahead++) {
        all.add((row + ahead * direction.rows()) * width + column + ahead * direction.columns());
      }
      return List.copyOf(all);
    }
  }

  private StartPlaces() {}

  /**
   * The twelve start places in their fixed order; columns and rows count from 0. The four places
   * between the corners and the middle lie two columns further in than planned, so that no snake
   * stands in front of a corner snake on the smaller fields.
   */
  static List<StartPlace> of(int width, int height) {
    int b = width;
    int h = height;
    return List.of(
        place(5, 2, Direction.RIGHT),
        place(b - 4, h - 1, Direction.LEFT),
        place(b - 4, 2, Direction.LEFT),
        place(5, h - 1, Direction.RIGHT),
        place(b / 2, 4, Direction.DOWN),
        place(b / 2 + 1, h - 3, Direction.UP),
        place(4, h / 2, Direction.RIGHT),
        place(b - 3, h / 2 + 1, Direction.LEFT),
        place(b / 4 + 3, 4, Direction.DOWN),
        place(3 * b / 4 - 2, h - 3, Direction.UP),
        place(3 * b / 4 - 2, 4, Direction.DOWN),
        place(b / 4 + 3, h - 3, Direction.UP));
  }

  /** The table counts columns and rows from 1. */
  private static StartPlace place(int column, int row, Direction direction) {
    return new StartPlace(column - 1, row - 1, direction);
  }

  /**
   * The players in the order they get the start places: first of red, first of blue, second of red
   * and so on, then the rest of the larger team.
   */
  static List<Nickname> order(Map<Team, List<Nickname>> teams) {
    List<Nickname> red = teams.getOrDefault(Team.RED, List.of());
    List<Nickname> blue = teams.getOrDefault(Team.BLUE, List.of());
    List<Nickname> order = new ArrayList<>();
    for (int index = 0; index < Math.max(red.size(), blue.size()); index++) {
      if (index < red.size()) {
        order.add(red.get(index));
      }
      if (index < blue.size()) {
        order.add(blue.get(index));
      }
    }
    return List.copyOf(order);
  }
}

package de.friendsduel.geography;

import java.util.BitSet;

/**
 * A map of {@link #COLUMNS} by {@link #ROWS} cells. Each layer is a list of run lengths, row by
 * row, beginning with the cells that are not set.
 *
 * @param outline the shape to guess
 * @param land all land, the shape included
 * @param borders the borders between the neighbours
 */
public record OutlineMap(String outline, String land, String borders, int placeX, int placeY) {

  public static final int COLUMNS = 200;
  public static final int ROWS = 150;

  /** The set cells of a layer, by row times {@link #COLUMNS} plus column. */
  public static BitSet cellsOf(String layer) {
    BitSet cells = new BitSet(COLUMNS * ROWS);
    int at = 0;
    boolean set = false;
    for (String run : layer.split(" ")) {
      int length = run.isEmpty() ? 0 : Integer.parseInt(run);
      if (set) {
        cells.set(at, at + length);
      }
      at += length;
      set = !set;
    }
    return cells;
  }
}

package de.friendsduel.round.cardgolf;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;

/**
 * One hole to play: rows of fields from the green at the top to the tee at the bottom.
 *
 * @param rows the letter of each {@link Ground}
 * @param par how many strokes a good player needs
 */
record Course(List<String> rows, Field tee, Field cup, int par) {

  static final int COLUMNS = 9;
  static final int ROWS = 11;

  /** Strokes beyond par after which a player picks the ball up. */
  private static final int STROKES_OVER_PAR = 4;

  private static final char TEE = 'S';
  private static final char CUP = 'H';

  /** Reads a drawing with {@code S} for the tee on the fairway and {@code H} for the cup. */
  static Course drawn(int par, String... drawing) {
    List<String> rows = List.of(drawing);
    if (rows.size() != ROWS || rows.stream().anyMatch(row -> row.length() != COLUMNS)) {
      throw new IllegalArgumentException("A course has %d x %d fields.".formatted(COLUMNS, ROWS));
    }
    return new Course(
        rows.stream().map(row -> row.replace(TEE, 'F').replace(CUP, 'G')).toList(),
        find(rows, TEE),
        find(rows, CUP),
        par);
  }

  private static Field find(List<String> rows, char letter) {
    return IntStream.range(0, ROWS)
        .filter(row -> rows.get(row).indexOf(letter) >= 0)
        .mapToObj(row -> new Field(rows.get(row).indexOf(letter), row))
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("The course has no " + letter + "."));
  }

  Course mirrored() {
    return new Course(
        rows.stream().map(row -> new StringBuilder(row).reverse().toString()).toList(),
        mirrored(tee),
        mirrored(cup),
        par);
  }

  private static Field mirrored(Field field) {
    return new Field(COLUMNS - 1 - field.column(), field.row());
  }

  int mostStrokes() {
    return par + STROKES_OVER_PAR;
  }

  Ground groundAt(Field field) {
    return Ground.of(rows.get(field.row()).charAt(field.column()));
  }

  /** Every field the card can bring a ball to, each once, those of the nudge last. */
  List<Field> reachable(Field from, int card) {
    Set<Field> fields = new LinkedHashSet<>();
    IntStream.concat(groundAt(from).distancesOf(card), IntStream.of(1))
        .forEach(distance -> fields.addAll(around(from, distance)));
    return List.copyOf(fields);
  }

  private static List<Field> around(Field from, int distance) {
    List<Field> fields = new ArrayList<>();
    for (int rows = -1; rows <= 1; rows++) {
      for (int columns = -1; columns <= 1; columns++) {
        Field to = from.away(columns * distance, rows * distance);
        if (!to.equals(from) && isOnTheCourse(to)) {
          fields.add(to);
        }
      }
    }
    return fields;
  }

  private static boolean isOnTheCourse(Field field) {
    return field.column() >= 0
        && field.column() < COLUMNS
        && field.row() >= 0
        && field.row() < ROWS;
  }
}

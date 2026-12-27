package de.friendsduel.round.cardgolf;

/** One field of a course, counted from its upper left corner. */
record Field(int column, int row) {

  Field away(int columns, int rows) {
    return new Field(column + columns, row + rows);
  }

  /** How many fields a ball flies from here to there when it may turn on the way. */
  int distanceTo(Field other) {
    return Math.max(Math.abs(column - other.column), Math.abs(row - other.row));
  }
}

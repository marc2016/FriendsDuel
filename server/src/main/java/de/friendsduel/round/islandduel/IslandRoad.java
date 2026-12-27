package de.friendsduel.round.islandduel;

/** A way between two neighbouring corners, the lower one first, whether built or not. */
public record IslandRoad(int from, int to) {

  public IslandRoad {
    if (from >= to) {
      throw new IllegalArgumentException(
          "The lower corner comes first: %d, %d".formatted(from, to));
    }
  }

  static IslandRoad between(int one, int other) {
    return new IslandRoad(Math.min(one, other), Math.max(one, other));
  }

  boolean touches(int corner) {
    return from == corner || to == corner;
  }

  int otherEnd(int corner) {
    return from == corner ? to : from;
  }
}

package de.friendsduel.round.islandduel;

import java.time.Duration;

/** The fixed values of the island duel. */
final class IslandRules {

  static final Duration SETTLE = Duration.ofSeconds(25);
  static final Duration ROLL = Duration.ofSeconds(8);
  static final Duration HARVEST = Duration.ofSeconds(5);
  static final Duration RESULT = Duration.ofSeconds(12);

  /** The numbers of the fields are the sides of a die. */
  static final int SIDES = 6;

  /** So many equal resources the bank takes for one of another kind. */
  static final int SWAP = 3;

  /** Wood and clay for two roads lie ready from the start. */
  static final int START_STOCK = 2;

  static final int VILLAGES_AT_THE_START = 2;

  static final int SHORTEST_LONG_ROAD = 4;
  static final int LONG_ROAD_POINTS = 2;

  private IslandRules() {}
}

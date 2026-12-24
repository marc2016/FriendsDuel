package de.friendsduel.round.confettibomb;

import java.time.Duration;

/** The fixed numbers of the confetti bomb, in one place. */
final class ConfettiBombRules {

  /** With this fault the bomb goes off. */
  static final int FAULTS_TO_POP = 3;

  /** What every fault takes off the clock. */
  static final Duration FAULT_COSTS = Duration.ofSeconds(20);

  /** Fewer players cannot split bomb and manual. */
  static final int LEAST_PLAYERS = 2;

  static final int WIRES = 5;

  /** So many wire rules at least, also for a single reader. */
  static final int LEAST_WIRE_RULES = 5;

  /** So many wire rules at most: one for each reader of a full room. */
  static final int MOST_WIRE_RULES = 11;

  static final int SYMBOLS_SHOWN = 4;

  /** Entries of the symbols table: at least one for each reader of a full room. */
  static final int SYMBOLS_LISTED = 12;

  static final int LIGHTS = 5;

  /** A button let go sooner was only touched. */
  static final Duration SHORTEST_HOLD = Duration.ofSeconds(1);

  /** How far the clock on the device may be off the clock of the server. */
  static final Duration CLOCK_TOLERANCE = Duration.ofSeconds(2);

  /** How long the solution stays on screen. */
  static final Duration REVIEW_SHOWN = Duration.ofSeconds(20);

  private ConfettiBombRules() {}
}

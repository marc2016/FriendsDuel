package de.friendsduel.round;

/** How hard a game is to get into; the web app names each value in German. */
public enum GameLevel {
  /** Explained in one sentence, no tactics. */
  BEGINNER,
  /** Needs knowledge, speed or bluffing. */
  INTERMEDIATE,
  /** Has rules of its own to learn and tactics over several minutes. */
  EXPERT
}

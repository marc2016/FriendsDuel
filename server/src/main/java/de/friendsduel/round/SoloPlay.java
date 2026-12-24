package de.friendsduel.round;

/** What a single player gets out of a game when nobody else but bots is in the room. */
public enum SoloPlay {
  /** Bots take part. */
  AGAINST_BOTS,
  /** Bots sit the game out, but it can be tried out alone. */
  ALONE,
  /** Neither: the game needs other people. */
  IMPOSSIBLE
}

package de.friendsduel.round.snowballfight;

/** What became of a snowball. */
public enum SnowballEnd {
  /** It hit a player of the other team. */
  HIT,
  /** It hit a player who is frozen or still safe, and did nothing. */
  HARMLESS,
  WALL,
  GROUND,
  /** It fell apart in the air and drops straight down. */
  FELL_APART,
  BALLOON
}

package de.friendsduel.room;

/** In which order the entries of the playlist are played. */
public enum EveningOrder {
  /** As the room admin arranged them. */
  FIXED,
  /** Before each game a wheel with every entry not played yet picks the next one. */
  WHEEL
}

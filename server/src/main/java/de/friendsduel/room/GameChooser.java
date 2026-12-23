package de.friendsduel.room;

/** Who chooses the games of the evening. */
public enum GameChooser {
  /** The room admin alone, with the playlist. */
  ADMIN,
  /** The players vote before the evening; what is on the playlist already stays and comes first. */
  PLAYERS
}

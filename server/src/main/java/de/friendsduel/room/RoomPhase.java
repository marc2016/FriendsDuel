package de.friendsduel.room;

public enum RoomPhase {
  LOBBY,
  // The players vote for the games, then see which won, before the evening starts.
  VOTE,
  ROUND,
  ROUND_BREAK,
  RESULT
}

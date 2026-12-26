package de.friendsduel.room;

public enum PauseCause {
  ROOM_ADMIN,
  MISSING_TEAM,
  RESTART,
  // The red carpet intro before the first round of an evening.
  INTRO,
  // The wheel and the reveal of the next game before a round.
  LEAD,
  // A new question stands there to be read before its time runs.
  READING,
  // After the result of a question, for a moment or until the room admin moves the show on.
  STANDINGS
}

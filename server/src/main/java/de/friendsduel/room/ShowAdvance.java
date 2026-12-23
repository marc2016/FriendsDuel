package de.friendsduel.room;

/** Whether the show goes on by itself after each question and the greeting. */
public enum ShowAdvance {
  /** The room admin moves the show on with "Weiter". */
  MANUAL,
  /** The show goes on by itself once the time is up. */
  AUTOMATIC
}

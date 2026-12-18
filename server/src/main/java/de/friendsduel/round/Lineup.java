package de.friendsduel.round;

/** Who plays at the same time in a game; the web app names each value in German. */
public enum Lineup {
  /** One player of each team against one of the other. */
  ONE_ON_ONE,
  /** One team plays together, then the other. */
  TEAM_VS_TEAM,
  /** All players of both teams act at the same time. */
  EVERYONE,
  /** One player after the other. */
  IN_TURN
}

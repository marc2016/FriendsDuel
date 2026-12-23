package de.friendsduel.room;

/** How the votes of the players become the games of the evening. */
public enum VoteMethod {
  /** Everyone names one game, and every game named is played. */
  WISH,
  /** Everyone has one vote; the games with the most votes win. */
  MAJORITY,
  /** Everyone has several votes and may put more than one on a game; the most votes win. */
  SPREAD,
  /** Everyone has several votes, each of them a ticket in the draw that picks the games. */
  LOTTERY;

  /** Whether everyone has as many votes as the room admin sets, and not just one. */
  boolean hasSeveralVotes() {
    return this == SPREAD || this == LOTTERY;
  }
}

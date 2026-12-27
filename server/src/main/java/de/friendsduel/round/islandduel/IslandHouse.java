package de.friendsduel.round.islandduel;

import de.friendsduel.room.Team;

/** A village, or a castle that has grown from one. */
public record IslandHouse(int corner, Team team, boolean castle) {

  /** So many cards the house gets from a field that yields. */
  int yield() {
    return castle ? 2 : 1;
  }

  int points() {
    return (castle ? IslandBuilding.CASTLE : IslandBuilding.VILLAGE).points();
  }
}

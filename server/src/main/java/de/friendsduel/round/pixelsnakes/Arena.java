package de.friendsduel.round.pixelsnakes;

/** The size of the arena. It is larger than what a player sees of it. */
record Arena(int width, int height) {

  static Arena of(int players) {
    if (players <= 4) {
      return new Arena(840, 560);
    }
    return players <= 8 ? new Arena(1020, 680) : new Arena(1200, 800);
  }

  /** Whether the place is at least so far away from every wall. */
  boolean holds(Spot spot, double room) {
    return spot.x() >= room
        && spot.y() >= room
        && spot.x() <= width - room
        && spot.y() <= height - room;
  }
}

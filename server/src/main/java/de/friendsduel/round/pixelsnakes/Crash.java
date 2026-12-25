package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;

/** A crash in a tick, with the place of the head. */
record Crash(Nickname player, Cause cause, Spot place) {

  enum Cause {
    WALL,
    SNAKE,
    HEAD
  }
}

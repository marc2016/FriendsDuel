package de.friendsduel.round.taprace;

import de.friendsduel.room.Team;

/** Where a lane ended in a heat: alone a player with race points, in the relay a team. */
record Place(String owner, Team team, int place, int taps, int racePoints) {}

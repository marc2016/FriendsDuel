package de.friendsduel.round.museumnight;

import de.friendsduel.round.walking.WorldPlace;

/** Where the last alarm came from, and at which tick. */
record Spotted(WorldPlace place, int tick) {}

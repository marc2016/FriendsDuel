package de.friendsduel.round.alienalarm;

/** A gate at the edge that lets out an alien in a moment. */
record Gate(int edge, AlienKind kind, int colour, int opensAt) {}

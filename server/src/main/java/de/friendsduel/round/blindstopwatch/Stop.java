package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.Nickname;

/** A press of STOPP as the device measured it: the time from the start frame to the touch. */
record Stop(Nickname player, int durationMillis) {}

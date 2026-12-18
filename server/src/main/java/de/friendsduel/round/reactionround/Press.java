package de.friendsduel.round.reactionround;

import de.friendsduel.room.Nickname;

/** A press as the device reported it: the time from its signal to the touch, negative if before. */
record Press(Nickname player, int durationMillis) {}

package de.friendsduel.round.hotpotato;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

/** A pass that popped at {@code holder}; it counts against {@code team}. */
record Pop(Nickname holder, Team team) {}

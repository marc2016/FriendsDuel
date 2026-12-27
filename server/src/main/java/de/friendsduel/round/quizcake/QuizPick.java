package de.friendsduel.round.quizcake;

import de.friendsduel.room.Nickname;
import java.time.Instant;

/** The answer a player has tapped, by its place among the four. */
record QuizPick(Nickname player, int option, Instant at) {}

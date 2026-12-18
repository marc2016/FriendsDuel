package de.friendsduel.round.estimationduel;

import de.friendsduel.room.Nickname;
import java.time.Instant;

record PlayerEstimate(Nickname player, long value, Instant at) {}

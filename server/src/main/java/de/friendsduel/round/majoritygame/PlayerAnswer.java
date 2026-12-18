package de.friendsduel.round.majoritygame;

import de.friendsduel.room.Nickname;
import java.time.Instant;

record PlayerAnswer(Nickname player, String text, Instant at) {}

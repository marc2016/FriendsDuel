package de.friendsduel.round.bluffgame;

import de.friendsduel.room.Nickname;
import java.time.Instant;

record PlayerBluff(Nickname player, String text, Instant at) {}

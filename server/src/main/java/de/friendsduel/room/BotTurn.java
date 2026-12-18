package de.friendsduel.room;

import java.time.Instant;

/** A bot of the running round and the moment, in server time, of its next move. */
public record BotTurn(Nickname bot, Instant at) {}

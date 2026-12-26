package de.friendsduel.protocol;

/** How many devices watch the room of the player right now; none until the first is told. */
public record SpectatorCount(int devices) implements ServerMessage {}

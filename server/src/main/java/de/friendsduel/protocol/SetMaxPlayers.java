package de.friendsduel.protocol;

public record SetMaxPlayers(int maxPlayers) implements ClientMessage {}

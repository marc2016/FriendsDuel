package de.friendsduel.protocol;

public record RoundStarted(int number, int count) implements ServerMessage {}

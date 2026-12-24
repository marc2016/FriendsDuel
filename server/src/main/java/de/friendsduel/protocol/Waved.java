package de.friendsduel.protocol;

public record Waved(String nickname, long at) implements ServerMessage {}

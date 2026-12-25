package de.friendsduel.protocol;

public record OpenContentEntry(String game, String entry) implements ClientMessage {}

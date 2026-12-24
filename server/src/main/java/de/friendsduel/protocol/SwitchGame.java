package de.friendsduel.protocol;

public record SwitchGame(String game, boolean enabled) implements ClientMessage {}

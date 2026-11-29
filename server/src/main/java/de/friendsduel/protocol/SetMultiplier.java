package de.friendsduel.protocol;

public record SetMultiplier(int position, int multiplier) implements ClientMessage {}

package de.friendsduel.protocol;

public record Register(String username, String password) implements ClientMessage {}

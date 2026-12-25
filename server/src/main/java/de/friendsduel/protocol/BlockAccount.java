package de.friendsduel.protocol;

public record BlockAccount(String username, boolean blocked) implements ClientMessage {}

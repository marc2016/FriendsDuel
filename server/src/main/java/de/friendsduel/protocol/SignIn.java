package de.friendsduel.protocol;

public record SignIn(String username, String password) implements ClientMessage {}

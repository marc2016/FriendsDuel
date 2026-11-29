package de.friendsduel.protocol;

public record SignInAsSiteAdmin(String secret) implements ClientMessage {}

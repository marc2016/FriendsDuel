package de.friendsduel.protocol;

public record SignInAsSuperAdmin(String username, String password) implements ClientMessage {}

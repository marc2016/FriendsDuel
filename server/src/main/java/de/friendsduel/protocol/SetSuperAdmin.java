package de.friendsduel.protocol;

public record SetSuperAdmin(String username, boolean superAdmin) implements ClientMessage {}

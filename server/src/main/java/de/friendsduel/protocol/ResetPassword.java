package de.friendsduel.protocol;

public record ResetPassword(String username, String newPassword) implements ClientMessage {}

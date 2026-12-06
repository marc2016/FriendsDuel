package de.friendsduel.protocol;

public record ChangePassword(String currentPassword, String newPassword) implements ClientMessage {}

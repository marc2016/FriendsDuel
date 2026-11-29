package de.friendsduel.protocol;

public record PlayerView(String nickname, boolean admin, boolean self, boolean connected) {}

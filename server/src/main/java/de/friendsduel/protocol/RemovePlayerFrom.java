package de.friendsduel.protocol;

public record RemovePlayerFrom(String code, String nickname) implements ClientMessage {}

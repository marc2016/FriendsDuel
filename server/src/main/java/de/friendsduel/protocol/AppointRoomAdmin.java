package de.friendsduel.protocol;

public record AppointRoomAdmin(String code, String nickname) implements ClientMessage {}

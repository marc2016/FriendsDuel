package de.friendsduel.protocol;

/** Back to the seat the account has in the room, without its session key. */
public record EnterRoomOfAccount(String code) implements ClientMessage {}

package de.friendsduel.protocol;

/** Closes a room from outside, in which the account has the seat of the room admin. */
public record CloseRoomOfAccount(String code) implements ClientMessage {}

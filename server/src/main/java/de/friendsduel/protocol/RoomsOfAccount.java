package de.friendsduel.protocol;

import java.util.List;

/** The rooms in which the signed-in account has a seat, the one used last first. */
public record RoomsOfAccount(List<RoomOfAccountView> rooms) implements ServerMessage {}

package de.friendsduel.protocol;

import de.friendsduel.room.RoomLook;

public record RoomFound(String code, RoomLook look) implements ServerMessage {}

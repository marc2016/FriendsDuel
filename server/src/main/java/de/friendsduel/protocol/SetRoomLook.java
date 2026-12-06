package de.friendsduel.protocol;

import de.friendsduel.room.RoomLook;

public record SetRoomLook(RoomLook look) implements ClientMessage {}

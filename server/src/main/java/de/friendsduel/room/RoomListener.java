package de.friendsduel.room;

/** Learns what happens to the rooms before it is saved, within the turn of the room. */
public interface RoomListener {

  default void opened(Room room) {}

  default void changing(Room before, Room after) {}

  default void deleted(Room room) {}
}

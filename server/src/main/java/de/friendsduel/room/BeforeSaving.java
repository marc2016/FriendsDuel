package de.friendsduel.room;

public interface BeforeSaving {

  BeforeSaving NOTHING = (before, after) -> {};

  void changing(Room before, Room after);
}

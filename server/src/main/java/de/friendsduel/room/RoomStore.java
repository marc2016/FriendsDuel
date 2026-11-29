package de.friendsduel.room;

import java.time.Instant;
import java.util.List;

public interface RoomStore {

  void save(Room room, Instant savedAt);

  void delete(String code);

  List<SavedRoom> all();
}

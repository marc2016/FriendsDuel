package de.friendsduel.room;

import java.time.Instant;
import java.util.List;

public interface RoomStore {

  void save(Room room, Instant savedAt);

  void delete(String code);

  List<SavedRoom> all();

  // Also a saved room that could not be restored, so that its code is not given out again.
  boolean holds(String code);
}

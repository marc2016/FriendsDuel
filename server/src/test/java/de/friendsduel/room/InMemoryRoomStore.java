package de.friendsduel.room;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public final class InMemoryRoomStore implements RoomStore {

  private final Map<String, SavedRoom> saved = new ConcurrentHashMap<>();

  @Override
  public void save(Room room, Instant savedAt) {
    saved.put(room.code(), new SavedRoom(room, savedAt));
  }

  @Override
  public void delete(String code) {
    saved.remove(code);
  }

  @Override
  public List<SavedRoom> all() {
    return List.copyOf(saved.values());
  }

  @Override
  public boolean holds(String code) {
    return saved.containsKey(code);
  }
}

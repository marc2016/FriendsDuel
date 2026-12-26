package de.friendsduel.bots;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class InMemoryRoomAiKeyStore implements RoomAiKeyStore {

  private final Map<String, List<RoomAiKey>> saved = new ConcurrentHashMap<>();

  @Override
  public List<RoomAiKey> all() {
    return saved.values().stream().flatMap(List::stream).toList();
  }

  @Override
  public void replaceKeysOfRoom(String roomCode, List<RoomAiKey> keys) {
    saved.put(roomCode, List.copyOf(keys));
  }
}

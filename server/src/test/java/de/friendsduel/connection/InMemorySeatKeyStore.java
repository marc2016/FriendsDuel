package de.friendsduel.connection;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

final class InMemorySeatKeyStore implements SeatKeyStore {

  private final Map<String, SeatKey> saved = new ConcurrentHashMap<>();

  @Override
  public void save(SeatKey seatKey) {
    saved.put(seatKey.sessionKeyHash(), seatKey);
  }

  @Override
  public void delete(String sessionKeyHash) {
    saved.remove(sessionKeyHash);
  }

  @Override
  public void deleteKeysOfRoom(String roomCode) {
    saved.values().removeIf(seatKey -> seatKey.roomCode().equals(roomCode));
  }

  @Override
  public List<SeatKey> all() {
    return List.copyOf(saved.values());
  }
}

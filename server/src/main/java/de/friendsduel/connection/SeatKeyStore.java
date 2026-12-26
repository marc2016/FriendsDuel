package de.friendsduel.connection;

import java.util.List;

public interface SeatKeyStore {

  void save(SeatKey seatKey);

  void delete(String sessionKeyHash);

  void deleteKeysOfRoom(String roomCode);

  List<SeatKey> all();
}

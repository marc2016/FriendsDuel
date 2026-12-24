package de.friendsduel.bots;

import java.util.List;

public interface RoomAiKeyStore {

  List<RoomAiKey> all();

  /** Replaces everything saved for the room; an empty list removes it. */
  void replaceKeysOfRoom(String roomCode, List<RoomAiKey> keys);
}

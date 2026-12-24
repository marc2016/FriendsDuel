package de.friendsduel.bots;

/**
 * The key of a provider saved for one room.
 *
 * @param inUse whether the thinking bots of the room use this provider; at most one per room
 */
public record RoomAiKey(
    String roomCode, AiProvider provider, String model, String apiKey, boolean inUse) {

  RoomAiKey withInUse(boolean changed) {
    return new RoomAiKey(roomCode, provider, model, apiKey, changed);
  }

  /** Without the key, so that it never ends up in a log. */
  @Override
  public String toString() {
    return "RoomAiKey[roomCode=%s, provider=%s, model=%s, inUse=%s]"
        .formatted(roomCode, provider, model, inUse);
  }
}

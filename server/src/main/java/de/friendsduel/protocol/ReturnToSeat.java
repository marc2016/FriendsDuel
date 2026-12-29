package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/**
 * Brings a browser back to its seat. With a room code only if the seat is in that room: whoever
 * opens the link of another room wants to go there and keeps the seat for later.
 */
public record ReturnToSeat(String sessionKey, @Nullable String roomCode) implements ClientMessage {

  public boolean isForAnotherRoomThan(String codeOfSeat) {
    return roomCode != null && !roomCode.equalsIgnoreCase(codeOfSeat);
  }
}

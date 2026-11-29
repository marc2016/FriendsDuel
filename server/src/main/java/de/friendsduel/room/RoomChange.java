package de.friendsduel.room;

import java.util.List;

public record RoomChange(Room room, List<MatchEffect> effects) {

  public static RoomChange withoutEffects(Room room) {
    return new RoomChange(room, List.of());
  }
}

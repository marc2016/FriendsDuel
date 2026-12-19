package de.friendsduel.room;

import java.util.List;

// A light change only carries effects: the platform shows no new views for it and saves the room
// a little later instead of at once.
public record RoomChange(Room room, List<MatchEffect> effects, boolean light) {

  public RoomChange(Room room, List<MatchEffect> effects) {
    this(room, effects, false);
  }

  public static RoomChange withoutEffects(Room room) {
    return new RoomChange(room, List.of());
  }

  public static RoomChange light(Room room, List<MatchEffect> effects) {
    return new RoomChange(room, effects, true);
  }
}

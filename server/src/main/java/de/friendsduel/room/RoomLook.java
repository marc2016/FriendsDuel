package de.friendsduel.room;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum RoomLook {
  @JsonProperty("pixel")
  PIXEL,
  @JsonProperty("animated")
  ANIMATED,
  /** The show in 3D, drawn by Godot on large screens; everything else looks like ANIMATED. */
  @JsonProperty("show3d")
  SHOW_3D
}

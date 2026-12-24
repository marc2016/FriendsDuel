package de.friendsduel.room;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum RoomLook {
  @JsonProperty("pixel")
  PIXEL,
  @JsonProperty("animated")
  ANIMATED
}

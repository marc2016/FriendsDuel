package de.friendsduel.room;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum RoomLook {
  @JsonProperty("pixel")
  PIXEL,
  @JsonProperty("primetime")
  PRIMETIME,
  @JsonProperty("comic-pop")
  COMIC_POP
}

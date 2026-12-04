package de.friendsduel.round.posterround;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum PosterPhase {
  @JsonProperty("unavailable")
  UNAVAILABLE,
  @JsonProperty("revealing")
  REVEALING,
  @JsonProperty("answering")
  ANSWERING,
  @JsonProperty("resolved")
  RESOLVED,
  @JsonProperty("over")
  OVER
}

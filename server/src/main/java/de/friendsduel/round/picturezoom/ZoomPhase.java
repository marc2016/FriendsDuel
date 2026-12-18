package de.friendsduel.round.picturezoom;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum ZoomPhase {
  @JsonProperty("countdown")
  COUNTDOWN,
  @JsonProperty("zooming")
  ZOOMING,
  @JsonProperty("answering")
  ANSWERING,
  @JsonProperty("overtime")
  OVERTIME,
  @JsonProperty("resolving")
  RESOLVING,
  @JsonProperty("unavailable")
  UNAVAILABLE,
  @JsonProperty("over")
  OVER
}

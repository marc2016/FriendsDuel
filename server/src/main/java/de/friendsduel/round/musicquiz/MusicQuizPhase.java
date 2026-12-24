package de.friendsduel.round.musicquiz;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum MusicQuizPhase {
  @JsonProperty("unavailable")
  UNAVAILABLE,
  @JsonProperty("loading")
  LOADING,
  @JsonProperty("playing")
  PLAYING,
  @JsonProperty("answering")
  ANSWERING,
  @JsonProperty("revealing")
  REVEALING,
  @JsonProperty("over")
  OVER
}

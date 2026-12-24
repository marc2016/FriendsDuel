package de.friendsduel.round.hideandseek;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(HideAndSeekPhase.Hiding.class),
  @JsonSubTypes.Type(HideAndSeekPhase.Seeking.class),
  @JsonSubTypes.Type(HideAndSeekPhase.Reveal.class),
  @JsonSubTypes.Type(HideAndSeekPhase.Over.class)
})
sealed interface HideAndSeekPhase {

  @JsonTypeName("hiding")
  record Hiding(TimeLimit timeLimit) implements HideAndSeekPhase {}

  @JsonTypeName("seeking")
  record Seeking(TimeLimit timeLimit) implements HideAndSeekPhase {}

  /**
   * The light is on, and the camera goes from one hiding place to the next.
   *
   * @param shown the number of the hiding place the camera is at, from 0
   */
  @JsonTypeName("reveal")
  record Reveal(TimeLimit timeLimit, int shown) implements HideAndSeekPhase {}

  @JsonTypeName("over")
  record Over() implements HideAndSeekPhase {}
}

package de.friendsduel.round.samewavelength;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(WavelengthPhase.Hinting.class),
  @JsonSubTypes.Type(WavelengthPhase.Adjusting.class),
  @JsonSubTypes.Type(WavelengthPhase.LastCall.class),
  @JsonSubTypes.Type(WavelengthPhase.Revealed.class),
  @JsonSubTypes.Type(WavelengthPhase.Over.class)
})
sealed interface WavelengthPhase {

  /** The giver thinks about a hint. */
  @JsonTypeName("hinting")
  record Hinting(TimeLimit timeLimit) implements WavelengthPhase {}

  /** The team sets its pointers, the other team may already tip a side. */
  @JsonTypeName("adjusting")
  record Adjusting(TimeLimit timeLimit) implements WavelengthPhase {}

  /** The pointers stand still, and the rest of the other team tips a side. */
  @JsonTypeName("lastCall")
  record LastCall(TimeLimit timeLimit) implements WavelengthPhase {}

  @JsonTypeName("revealed")
  record Revealed(TimeLimit timeLimit, WavelengthResult result) implements WavelengthPhase {}

  @JsonTypeName("over")
  record Over() implements WavelengthPhase {}
}

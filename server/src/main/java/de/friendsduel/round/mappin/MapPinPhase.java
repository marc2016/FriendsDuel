package de.friendsduel.round.mappin;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(MapPinPhase.Pinning.class),
  @JsonSubTypes.Type(MapPinPhase.Revealing.class),
  @JsonSubTypes.Type(MapPinPhase.Over.class)
})
sealed interface MapPinPhase {

  @JsonTypeName("pinning")
  record Pinning(TimeLimit timeLimit) implements MapPinPhase {}

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit, PinResult result) implements MapPinPhase {}

  @JsonTypeName("over")
  record Over() implements MapPinPhase {}
}

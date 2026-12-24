package de.friendsduel.round.countryoutlines;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(OutlinePhase.Guessing.class),
  @JsonSubTypes.Type(OutlinePhase.Revealed.class),
  @JsonSubTypes.Type(OutlinePhase.Over.class)
})
sealed interface OutlinePhase {

  /**
   * @param hints how many hints are shown beside the outline
   * @param timeLimit the time for all hints together
   */
  @JsonTypeName("guessing")
  record Guessing(int hints, TimeLimit timeLimit) implements OutlinePhase {}

  @JsonTypeName("revealed")
  record Revealed(TimeLimit timeLimit) implements OutlinePhase {}

  @JsonTypeName("over")
  record Over() implements OutlinePhase {}
}

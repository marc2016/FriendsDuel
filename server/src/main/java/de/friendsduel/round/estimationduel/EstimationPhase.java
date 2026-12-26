package de.friendsduel.round.estimationduel;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(EstimationPhase.Estimating.class),
  @JsonSubTypes.Type(EstimationPhase.Suspense.class),
  @JsonSubTypes.Type(EstimationPhase.Revealing.class),
  @JsonSubTypes.Type(EstimationPhase.Over.class)
})
sealed interface EstimationPhase {

  @JsonTypeName("estimating")
  record Estimating(TimeLimit timeLimit) implements EstimationPhase {}

  /** The answers of all players are uncovered one by one. */
  @JsonTypeName("suspense")
  record Suspense(TimeLimit timeLimit) implements EstimationPhase {}

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit, QuestionResult result) implements EstimationPhase {}

  @JsonTypeName("over")
  record Over() implements EstimationPhase {}
}

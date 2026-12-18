package de.friendsduel.round.bluffgame;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(BluffPhase.Bluffing.class),
  @JsonSubTypes.Type(BluffPhase.Voting.class),
  @JsonSubTypes.Type(BluffPhase.Revealing.class),
  @JsonSubTypes.Type(BluffPhase.Over.class)
})
sealed interface BluffPhase {

  @JsonTypeName("bluffing")
  record Bluffing(TimeLimit timeLimit) implements BluffPhase {}

  @JsonTypeName("voting")
  record Voting(TimeLimit timeLimit, List<BallotAnswer> ballot) implements BluffPhase {}

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit, List<BallotAnswer> ballot, QuestionResult result, int step)
      implements BluffPhase {}

  @JsonTypeName("over")
  record Over() implements BluffPhase {}
}

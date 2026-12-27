package de.friendsduel.round.cardgolf;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(CardGolfPhase.Playing.class),
  @JsonSubTypes.Type(CardGolfPhase.Scoring.class),
  @JsonSubTypes.Type(CardGolfPhase.Over.class)
})
sealed interface CardGolfPhase {

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements CardGolfPhase {}

  @JsonTypeName("scoring")
  record Scoring(TimeLimit timeLimit, HoleResult result) implements CardGolfPhase {}

  @JsonTypeName("over")
  record Over() implements CardGolfPhase {}
}

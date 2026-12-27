package de.friendsduel.round.quizcake;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(QuizCakePhase.Voting.class),
  @JsonSubTypes.Type(QuizCakePhase.Choosing.class),
  @JsonSubTypes.Type(QuizCakePhase.Answering.class),
  @JsonSubTypes.Type(QuizCakePhase.Revealing.class),
  @JsonSubTypes.Type(QuizCakePhase.Over.class)
})
sealed interface QuizCakePhase {

  /** Everyone names the topics they would like to play. */
  @JsonTypeName("voting")
  record Voting(TimeLimit timeLimit) implements QuizCakePhase {}

  /** One player of the team at turn chooses the topic of the next question. */
  @JsonTypeName("choosing")
  record Choosing(TimeLimit timeLimit, Nickname chooser) implements QuizCakePhase {}

  @JsonTypeName("answering")
  record Answering(TimeLimit timeLimit) implements QuizCakePhase {}

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit, QuizResult result) implements QuizCakePhase {}

  @JsonTypeName("over")
  record Over() implements QuizCakePhase {}
}

package de.friendsduel.round.reactionround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;

/** Where a heat stands. Waiting covers both the wait for the signal and the time to react. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(ReactionPhase.Waiting.class),
  @JsonSubTypes.Type(ReactionPhase.Showing.class),
  @JsonSubTypes.Type(ReactionPhase.Over.class)
})
sealed interface ReactionPhase {

  /** Before {@code signalAt} the devices wait, after it they show the signal until scored. */
  @JsonTypeName("waiting")
  record Waiting(Instant signalAt, Instant deadline) implements ReactionPhase {}

  /** The ranking of the heat stands for a while before the next heat begins. */
  @JsonTypeName("showing")
  record Showing(TimeLimit timeLimit, HeatResult result) implements ReactionPhase {}

  @JsonTypeName("over")
  record Over() implements ReactionPhase {}
}

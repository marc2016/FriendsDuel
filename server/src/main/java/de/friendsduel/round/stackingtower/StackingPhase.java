package de.friendsduel.round.stackingtower;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.List;

/** Where the round stands. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(StackingPhase.Countdown.class),
  @JsonSubTypes.Type(StackingPhase.Building.class),
  @JsonSubTypes.Type(StackingPhase.Closing.class),
  @JsonSubTypes.Type(StackingPhase.Result.class),
  @JsonSubTypes.Type(StackingPhase.Over.class)
})
sealed interface StackingPhase {

  @JsonTypeName("countdown")
  record Countdown(TimeLimit timeLimit) implements StackingPhase {}

  @JsonTypeName("building")
  record Building(TimeLimit timeLimit) implements StackingPhase {}

  /** The building time is over; taps from within it may still arrive until {@code until}. */
  @JsonTypeName("closing")
  record Closing(Instant until) implements StackingPhase {}

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit, List<Team> winners) implements StackingPhase {}

  @JsonTypeName("over")
  record Over(List<Team> winners) implements StackingPhase {}
}

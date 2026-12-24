package de.friendsduel.round.timeline;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(TimelinePhase.Placing.class),
  @JsonSubTypes.Type(TimelinePhase.Stealing.class),
  @JsonSubTypes.Type(TimelinePhase.Revealing.class),
  @JsonSubTypes.Type(TimelinePhase.Over.class)
})
sealed interface TimelinePhase {

  @JsonTypeName("placing")
  record Placing(TimeLimit timeLimit) implements TimelinePhase {}

  /** The other team tries; the wrong gap is missing if the team at turn chose none. */
  @JsonTypeName("stealing")
  record Stealing(TimeLimit timeLimit, @Nullable Integer wrongGap) implements TimelinePhase {}

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit, TimelineResult result) implements TimelinePhase {}

  @JsonTypeName("over")
  record Over() implements TimelinePhase {}
}

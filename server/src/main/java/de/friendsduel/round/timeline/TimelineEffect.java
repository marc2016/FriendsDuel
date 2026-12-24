package de.friendsduel.round.timeline;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(TimelineEffect.TimelineMisplaced.class),
  @JsonSubTypes.Type(TimelineEffect.TimelineRevealed.class)
})
public sealed interface TimelineEffect {

  /** The team at turn chose a wrong gap or none, and the other team may steal now. */
  @JsonTypeName("misplaced")
  record TimelineMisplaced(Team team) implements TimelineEffect {}

  @JsonTypeName("revealed")
  record TimelineRevealed(@Nullable Team scorer, int points) implements TimelineEffect {}
}

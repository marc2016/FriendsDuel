package de.friendsduel.round.snowballfight;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(SnowballFightPhase.Ready.class),
  @JsonSubTypes.Type(SnowballFightPhase.Playing.class),
  @JsonSubTypes.Type(SnowballFightPhase.Result.class),
  @JsonSubTypes.Type(SnowballFightPhase.Over.class)
})
sealed interface SnowballFightPhase {

  /** Everybody finds the own figure and the own side. */
  @JsonTypeName("ready")
  record Ready(TimeLimit timeLimit) implements SnowballFightPhase {}

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements SnowballFightPhase {}

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit) implements SnowballFightPhase {}

  @JsonTypeName("over")
  record Over() implements SnowballFightPhase {}
}

package de.friendsduel.round.sockhunt;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(SockHuntPhase.Ready.class),
  @JsonSubTypes.Type(SockHuntPhase.Playing.class),
  @JsonSubTypes.Type(SockHuntPhase.Result.class),
  @JsonSubTypes.Type(SockHuntPhase.Over.class)
})
sealed interface SockHuntPhase {

  /** Everybody finds the own crosshair. */
  @JsonTypeName("ready")
  record Ready(TimeLimit timeLimit) implements SockHuntPhase {}

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements SockHuntPhase {}

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit) implements SockHuntPhase {}

  @JsonTypeName("over")
  record Over() implements SockHuntPhase {}
}

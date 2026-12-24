package de.friendsduel.round.alienalarm;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(AlienAlarmPhase.Ready.class),
  @JsonSubTypes.Type(AlienAlarmPhase.Playing.class),
  @JsonSubTypes.Type(AlienAlarmPhase.Result.class),
  @JsonSubTypes.Type(AlienAlarmPhase.Over.class)
})
sealed interface AlienAlarmPhase {

  /** Everybody reads who defends and which side is whose. */
  @JsonTypeName("ready")
  record Ready(TimeLimit timeLimit) implements AlienAlarmPhase {}

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements AlienAlarmPhase {}

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit) implements AlienAlarmPhase {}

  @JsonTypeName("over")
  record Over() implements AlienAlarmPhase {}
}

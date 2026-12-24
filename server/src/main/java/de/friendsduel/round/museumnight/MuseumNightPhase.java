package de.friendsduel.round.museumnight;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(MuseumNightPhase.Ready.class),
  @JsonSubTypes.Type(MuseumNightPhase.Playing.class),
  @JsonSubTypes.Type(MuseumNightPhase.Result.class),
  @JsonSubTypes.Type(MuseumNightPhase.Over.class)
})
sealed interface MuseumNightPhase {

  /** Everybody reads who sneaks, who guards and who sits at the cameras. */
  @JsonTypeName("ready")
  record Ready(TimeLimit timeLimit) implements MuseumNightPhase {}

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements MuseumNightPhase {}

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit) implements MuseumNightPhase {}

  @JsonTypeName("over")
  record Over() implements MuseumNightPhase {}
}

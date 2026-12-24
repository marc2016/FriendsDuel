package de.friendsduel.round.pixelrace;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(PixelRacePhase.Ready.class),
  @JsonSubTypes.Type(PixelRacePhase.Racing.class),
  @JsonSubTypes.Type(PixelRacePhase.Result.class),
  @JsonSubTypes.Type(PixelRacePhase.Over.class)
})
sealed interface PixelRacePhase {

  /** The traffic light counts down. */
  @JsonTypeName("ready")
  record Ready(TimeLimit timeLimit) implements PixelRacePhase {}

  /**
   * @param start when the light turned green; the ticks count from here
   * @param timeLimit starts anew when the first car has finished
   */
  @JsonTypeName("racing")
  record Racing(Instant start, TimeLimit timeLimit) implements PixelRacePhase {}

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit) implements PixelRacePhase {}

  @JsonTypeName("over")
  record Over() implements PixelRacePhase {}
}

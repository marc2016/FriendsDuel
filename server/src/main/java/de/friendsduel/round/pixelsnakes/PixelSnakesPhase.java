package de.friendsduel.round.pixelsnakes;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(PixelSnakesPhase.Countdown.class),
  @JsonSubTypes.Type(PixelSnakesPhase.Playing.class),
  @JsonSubTypes.Type(PixelSnakesPhase.FinalWhistle.class),
  @JsonSubTypes.Type(PixelSnakesPhase.Over.class)
})
sealed interface PixelSnakesPhase {

  /** Everyone sees their snake and may already plan a turn; nothing moves. */
  @JsonTypeName("countdown")
  record Countdown(TimeLimit timeLimit) implements PixelSnakesPhase {}

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements PixelSnakesPhase {}

  @JsonTypeName("finalWhistle")
  record FinalWhistle(TimeLimit timeLimit, HeatResult result) implements PixelSnakesPhase {}

  @JsonTypeName("over")
  record Over(HeatResult result) implements PixelSnakesPhase {}
}

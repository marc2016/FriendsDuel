package de.friendsduel.round.blindstopwatch;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;

/** Where a heat stands. Running covers the countdown, the visible and the blind seconds. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(StopwatchPhase.Running.class),
  @JsonSubTypes.Type(StopwatchPhase.Showing.class),
  @JsonSubTypes.Type(StopwatchPhase.Over.class)
})
sealed interface StopwatchPhase {

  /**
   * @param startAt the moment the clock starts at 0,00 on every device, after the countdown
   * @param deadline the target plus 5 seconds plus 2 seconds for a slow connection after {@code
   *     startAt}
   */
  @JsonTypeName("running")
  record Running(Instant startAt, Instant deadline) implements StopwatchPhase {}

  /** The ranking of the heat stands for a while before the next heat begins. */
  @JsonTypeName("showing")
  record Showing(TimeLimit timeLimit, HeatResult result) implements StopwatchPhase {}

  @JsonTypeName("over")
  record Over() implements StopwatchPhase {}
}

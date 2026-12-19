package de.friendsduel.round.blindstopwatch;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

/** Show moments of the blind stopwatch. Nothing tells of a stop before the heat is revealed. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes(@JsonSubTypes.Type(BlindStopwatchEffect.StopwatchRevealed.class))
public sealed interface BlindStopwatchEffect {

  @JsonTypeName("revealed")
  record StopwatchRevealed(List<String> best, List<Team> winningTeams)
      implements BlindStopwatchEffect {}
}

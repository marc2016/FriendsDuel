package de.friendsduel.round.coloursequence;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** Where the round stands. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(ColourSequencePhase.Watching.class),
  @JsonSubTypes.Type(ColourSequencePhase.Repeating.class),
  @JsonSubTypes.Type(ColourSequencePhase.Between.class),
  @JsonSubTypes.Type(ColourSequencePhase.Result.class),
  @JsonSubTypes.Type(ColourSequencePhase.Over.class)
})
sealed interface ColourSequencePhase {

  /**
   * The server plays the pass field by field.
   *
   * @param step 0 for "Gut zusehen", else the place of the field that is lit or was lit last
   * @param lit the field lit now, empty in the dark pause after it
   */
  @JsonTypeName("watching")
  record Watching(int length, int step, @Nullable Pad lit, Instant nextAt)
      implements ColourSequencePhase {}

  @JsonTypeName("repeating")
  record Repeating(int length, TimeLimit timeLimit) implements ColourSequencePhase {}

  @JsonTypeName("between")
  record Between(int length, Instant until) implements ColourSequencePhase {}

  @JsonTypeName("result")
  record Result(int length, TimeLimit timeLimit, List<Team> winners)
      implements ColourSequencePhase {}

  @JsonTypeName("over")
  record Over(int length, List<Team> winners) implements ColourSequencePhase {}
}

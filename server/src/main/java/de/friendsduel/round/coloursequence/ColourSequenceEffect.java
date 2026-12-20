package de.friendsduel.round.coloursequence;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

/** Show moments of the colour sequence. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(ColourSequenceEffect.PadLit.class),
  @JsonSubTypes.Type(ColourSequenceEffect.PlayerOut.class),
  @JsonSubTypes.Type(ColourSequenceEffect.SequenceResult.class)
})
public sealed interface ColourSequenceEffect {

  /** A field lit up while the pass is played; {@code step} is its place in the pass. */
  @JsonTypeName("padLit")
  record PadLit(Pad pad, int step) implements ColourSequenceEffect {}

  @JsonTypeName("playerOut")
  record PlayerOut(String player, Team team, int length) implements ColourSequenceEffect {}

  @JsonTypeName("result")
  record SequenceResult(List<Team> winners) implements ColourSequenceEffect {}
}

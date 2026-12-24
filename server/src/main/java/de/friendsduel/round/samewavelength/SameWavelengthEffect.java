package de.friendsduel.round.samewavelength;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.Map;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(SameWavelengthEffect.WavelengthHintGiven.class),
  @JsonSubTypes.Type(SameWavelengthEffect.WavelengthPointerMoved.class),
  @JsonSubTypes.Type(SameWavelengthEffect.WavelengthRevealed.class)
})
public sealed interface SameWavelengthEffect {

  @JsonTypeName("hintGiven")
  record WavelengthHintGiven(String giver, String hint) implements SameWavelengthEffect {}

  /** {@code turn} is the number of the turn, so that a late one does not reach the next turn. */
  @JsonTypeName("pointerMoved")
  record WavelengthPointerMoved(int turn, String player, int position)
      implements SameWavelengthEffect {}

  @JsonTypeName("revealed")
  record WavelengthRevealed(@Nullable Team team, int points, Map<Team, Integer> gained)
      implements SameWavelengthEffect {}
}

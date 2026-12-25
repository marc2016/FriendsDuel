package de.friendsduel.round.mappin;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(MapPinEffect.MapPinLocked.class),
  @JsonSubTypes.Type(MapPinEffect.MapPinRevealed.class)
})
public sealed interface MapPinEffect {

  @JsonTypeName("locked")
  record MapPinLocked(String player) implements MapPinEffect {}

  @JsonTypeName("revealed")
  record MapPinRevealed(List<Team> winners) implements MapPinEffect {}
}

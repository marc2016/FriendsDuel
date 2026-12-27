package de.friendsduel.round.cardgolf;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(CardGolfEffect.GolfStruck.class),
  @JsonSubTypes.Type(CardGolfEffect.GolfHoled.class),
  @JsonSubTypes.Type(CardGolfEffect.GolfScored.class)
})
public sealed interface CardGolfEffect {

  @JsonTypeName("struck")
  record GolfStruck(String player, int card, boolean intoBunker) implements CardGolfEffect {}

  @JsonTypeName("holed")
  record GolfHoled(String player, int strokes) implements CardGolfEffect {}

  @JsonTypeName("scored")
  record GolfScored(List<Team> winners) implements CardGolfEffect {}
}

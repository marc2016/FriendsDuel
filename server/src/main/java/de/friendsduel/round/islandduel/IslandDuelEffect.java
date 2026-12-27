package de.friendsduel.round.islandduel;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(IslandDuelEffect.IslandDiceThrown.class),
  @JsonSubTypes.Type(IslandDuelEffect.IslandBuilt.class),
  @JsonSubTypes.Type(IslandDuelEffect.IslandLongRoadWon.class),
  @JsonSubTypes.Type(IslandDuelEffect.IslandWon.class)
})
public sealed interface IslandDuelEffect {

  @JsonTypeName("islandDiceThrown")
  record IslandDiceThrown(IslandDice dice) implements IslandDuelEffect {}

  @JsonTypeName("islandBuilt")
  record IslandBuilt(IslandBuilding building, Team team) implements IslandDuelEffect {}

  @JsonTypeName("islandLongRoadWon")
  record IslandLongRoadWon(Team team) implements IslandDuelEffect {}

  /**
   * @param team who won, nobody when it is a draw
   */
  @JsonTypeName("islandWon")
  record IslandWon(@Nullable Team team) implements IslandDuelEffect {}
}

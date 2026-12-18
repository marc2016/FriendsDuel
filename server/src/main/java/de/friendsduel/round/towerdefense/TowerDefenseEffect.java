package de.friendsduel.round.towerdefense;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(TowerDefenseEffect.TowerDefenseBreakthrough.class),
  @JsonSubTypes.Type(TowerDefenseEffect.TowerDefenseFinalWhistle.class)
})
public sealed interface TowerDefenseEffect {

  /** A monster of {@code sender} (team {@code team}) left {@code field} through its goal. */
  @JsonTypeName("breakthrough")
  record TowerDefenseBreakthrough(String field, String sender, Team team, Team fieldTeam)
      implements TowerDefenseEffect {}

  @JsonTypeName("finalWhistle")
  record TowerDefenseFinalWhistle(List<Team> winners, Map<Team, Integer> breakthroughs)
      implements TowerDefenseEffect {}
}

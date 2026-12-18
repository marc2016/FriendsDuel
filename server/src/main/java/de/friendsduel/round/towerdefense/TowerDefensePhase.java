package de.friendsduel.round.towerdefense;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(TowerDefensePhase.Playing.class),
  @JsonSubTypes.Type(TowerDefensePhase.FinalWhistle.class),
  @JsonSubTypes.Type(TowerDefensePhase.Over.class)
})
sealed interface TowerDefensePhase {

  @JsonTypeName("playing")
  record Playing(TimeLimit timeLimit) implements TowerDefensePhase {}

  @JsonTypeName("finalWhistle")
  record FinalWhistle(TimeLimit timeLimit, List<Team> winners) implements TowerDefensePhase {}

  @JsonTypeName("over")
  record Over(List<Team> winners) implements TowerDefensePhase {}
}

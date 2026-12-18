package de.friendsduel.round.estimationduel;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(EstimationDuelEffect.EstimationDuelEstimated.class),
  @JsonSubTypes.Type(EstimationDuelEffect.EstimationDuelRevealed.class)
})
public sealed interface EstimationDuelEffect {

  @JsonTypeName("estimated")
  record EstimationDuelEstimated(String player) implements EstimationDuelEffect {}

  @JsonTypeName("revealed")
  record EstimationDuelRevealed(
      List<Team> winners, List<String> bullseyes, Map<Team, Integer> points)
      implements EstimationDuelEffect {}
}

package de.friendsduel.round.reactionround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

/** Show moments of the reaction round. Nothing tells of a press before the heat is scored. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes(@JsonSubTypes.Type(ReactionRoundEffect.ReactionRoundScored.class))
public sealed interface ReactionRoundEffect {

  @JsonTypeName("scored")
  record ReactionRoundScored(
      List<String> winners, List<Team> winningTeams, List<String> falseStarts)
      implements ReactionRoundEffect {}
}

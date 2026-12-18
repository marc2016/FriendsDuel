package de.friendsduel.round.bluffgame;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(BluffGameEffect.BluffGameBluffed.class),
  @JsonSubTypes.Type(BluffGameEffect.BluffGameVotingStarted.class),
  @JsonSubTypes.Type(BluffGameEffect.BluffGameVoted.class),
  @JsonSubTypes.Type(BluffGameEffect.BluffGameVotesShown.class),
  @JsonSubTypes.Type(BluffGameEffect.BluffGameAuthorsShown.class),
  @JsonSubTypes.Type(BluffGameEffect.BluffGameTruthShown.class)
})
public sealed interface BluffGameEffect {

  @JsonTypeName("bluffed")
  record BluffGameBluffed(String player) implements BluffGameEffect {}

  @JsonTypeName("votingStarted")
  record BluffGameVotingStarted(int answers) implements BluffGameEffect {}

  @JsonTypeName("voted")
  record BluffGameVoted(String player) implements BluffGameEffect {}

  @JsonTypeName("votesShown")
  record BluffGameVotesShown(int votes) implements BluffGameEffect {}

  /** Who fell for a bluff, by the nicknames of its authors. */
  @JsonTypeName("authorsShown")
  record BluffGameAuthorsShown(Map<String, List<String>> fooledBy) implements BluffGameEffect {}

  @JsonTypeName("truthShown")
  record BluffGameTruthShown(Map<Team, Integer> points) implements BluffGameEffect {}
}

package de.friendsduel.round.posterround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(PosterRoundEffect.PosterBuzzed.class),
  @JsonSubTypes.Type(PosterRoundEffect.PosterTitleWrong.class),
  @JsonSubTypes.Type(PosterRoundEffect.PosterHelpShown.class),
  @JsonSubTypes.Type(PosterRoundEffect.PosterPointsDropped.class),
  @JsonSubTypes.Type(PosterRoundEffect.PosterSolved.class),
  @JsonSubTypes.Type(PosterRoundEffect.PosterUnsolved.class)
})
public sealed interface PosterRoundEffect {

  @JsonTypeName("buzzed")
  record PosterBuzzed(String player) implements PosterRoundEffect {}

  @JsonTypeName("wrongTitle")
  record PosterTitleWrong(String player, String text) implements PosterRoundEffect {}

  @JsonTypeName("helpShown")
  record PosterHelpShown() implements PosterRoundEffect {}

  @JsonTypeName("pointsDropped")
  record PosterPointsDropped(int points) implements PosterRoundEffect {}

  @JsonTypeName("solved")
  record PosterSolved(String player, Team team, int points, String title)
      implements PosterRoundEffect {}

  @JsonTypeName("unsolved")
  record PosterUnsolved(String title) implements PosterRoundEffect {}
}

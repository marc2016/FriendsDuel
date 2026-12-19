package de.friendsduel.round.drawingguess;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(DrawingGuessEffect.DrawingStroked.class),
  @JsonSubTypes.Type(DrawingGuessEffect.DrawingCleared.class),
  @JsonSubTypes.Type(DrawingGuessEffect.DrawingGuessed.class),
  @JsonSubTypes.Type(DrawingGuessEffect.DrawingSolved.class),
  @JsonSubTypes.Type(DrawingGuessEffect.DrawingUnsolved.class)
})
public sealed interface DrawingGuessEffect {

  // A piece of a stroke, in the form of StrokePiece; sent in a light step.
  @JsonTypeName("stroke")
  record DrawingStroked(int picture, String piece) implements DrawingGuessEffect {}

  @JsonTypeName("cleared")
  record DrawingCleared() implements DrawingGuessEffect {}

  // A guess that was not right; a near one without its text.
  @JsonTypeName("guessed")
  record DrawingGuessed(String player, Team team, @Nullable String text, boolean near)
      implements DrawingGuessEffect {}

  @JsonTypeName("solved")
  record DrawingSolved(String player, Team team, Team drawerTeam, int points, String term)
      implements DrawingGuessEffect {}

  @JsonTypeName("unsolved")
  record DrawingUnsolved(Team drawerTeam, String term) implements DrawingGuessEffect {}
}

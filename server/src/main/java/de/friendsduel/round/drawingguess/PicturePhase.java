package de.friendsduel.round.drawingguess;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(PicturePhase.Preparing.class),
  @JsonSubTypes.Type(PicturePhase.Drawing.class),
  @JsonSubTypes.Type(PicturePhase.Revealing.class),
  @JsonSubTypes.Type(PicturePhase.Over.class)
})
sealed interface PicturePhase {

  @JsonTypeName("preparing")
  record Preparing(Nickname drawer, TimeLimit timeLimit, boolean swapped)
      implements PicturePhase {}

  @JsonTypeName("drawing")
  record Drawing(Nickname drawer, TimeLimit timeLimit, boolean stealing) implements PicturePhase {}

  @JsonTypeName("revealing")
  record Revealing(Nickname drawer, TimeLimit timeLimit, PictureResult result)
      implements PicturePhase {}

  @JsonTypeName("over")
  record Over() implements PicturePhase {}

  // Who guessed the picture, or nobody (guesser null), and the points it brought.
  record PictureResult(@Nullable Nickname guesser, @Nullable Team team, int points) {}
}

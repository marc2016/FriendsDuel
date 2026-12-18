package de.friendsduel.round.picturezoom;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(PictureZoomEffect.PictureBuzzed.class),
  @JsonSubTypes.Type(PictureZoomEffect.PictureAnswerWrong.class),
  @JsonSubTypes.Type(PictureZoomEffect.PictureSolved.class),
  @JsonSubTypes.Type(PictureZoomEffect.PictureUnsolved.class)
})
public sealed interface PictureZoomEffect {

  @JsonTypeName("buzzed")
  record PictureBuzzed(String player, Team team) implements PictureZoomEffect {}

  @JsonTypeName("wrongAnswer")
  record PictureAnswerWrong(String player, String text, boolean tooGeneral)
      implements PictureZoomEffect {}

  @JsonTypeName("solved")
  record PictureSolved(String player, Team team, int points) implements PictureZoomEffect {}

  @JsonTypeName("unsolved")
  record PictureUnsolved() implements PictureZoomEffect {}
}

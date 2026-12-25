package de.friendsduel.round.picturewhispers;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(PictureWhispersEffect.PictureWhispersStepShown.class),
  @JsonSubTypes.Type(PictureWhispersEffect.PictureWhispersVotesShown.class)
})
public sealed interface PictureWhispersEffect {

  /** A step of the shown chain appears, by its number from 1 on. */
  @JsonTypeName("stepShown")
  record PictureWhispersStepShown(int step) implements PictureWhispersEffect {}

  /** The votes of the shown chain appear; names whose steps have the most, nobody without votes. */
  @JsonTypeName("votesShown")
  record PictureWhispersVotesShown(List<String> winners) implements PictureWhispersEffect {}
}

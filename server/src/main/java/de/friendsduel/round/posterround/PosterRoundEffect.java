package de.friendsduel.round.posterround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes(@JsonSubTypes.Type(PosterRoundEffect.PosterUnsolved.class))
public sealed interface PosterRoundEffect {

  @JsonTypeName("unsolved")
  record PosterUnsolved(String title) implements PosterRoundEffect {}
}

package de.friendsduel.round.posterround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "state")
@JsonSubTypes({
  @JsonSubTypes.Type(PosterRound.Unavailable.class),
  @JsonSubTypes.Type(PosterRound.Playing.class),
  @JsonSubTypes.Type(PosterRound.Over.class)
})
sealed interface PosterRound {

  @JsonTypeName("unavailable")
  record Unavailable(TimeLimit timeLimit) implements PosterRound {}

  @JsonTypeName("playing")
  record Playing(List<Poster> posters) implements PosterRound {}

  record Poster(int tmdbId, String title, String originalTitle, String posterPath) {}

  @JsonTypeName("over")
  record Over() implements PosterRound {}
}

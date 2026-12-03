package de.friendsduel.round.posterround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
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
  record Playing(PosterRoundSettings settings, List<Poster> posters, int current, Phase phase)
      implements PosterRound {

    Poster poster() {
      return posters.get(current);
    }

    boolean isLastPoster() {
      return current == posters.size() - 1;
    }

    Playing in(Phase next) {
      return new Playing(settings, posters, current, next);
    }

    Playing next(Instant at) {
      return new Playing(settings, posters, current + 1, Revealing.beginningAt(at));
    }
  }

  record Poster(int tmdbId, String title, String originalTitle, String posterPath, long tileSeed) {}

  @JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
  @JsonSubTypes({@JsonSubTypes.Type(Revealing.class), @JsonSubTypes.Type(Resolved.class)})
  sealed interface Phase {}

  @JsonTypeName("revealing")
  record Revealing(Instant revealStartedAt, int stage) implements Phase {

    static Revealing beginningAt(Instant at) {
      return new Revealing(at, 0);
    }

    Revealing at(Instant moment, int secondsUntilSharp) {
      return new Revealing(
          revealStartedAt,
          Reveal.stageAfter(Duration.between(revealStartedAt, moment), secondsUntilSharp));
    }
  }

  @JsonTypeName("resolved")
  record Resolved(TimeLimit timeLimit) implements Phase {}

  @JsonTypeName("over")
  record Over() implements PosterRound {}
}

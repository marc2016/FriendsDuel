package de.friendsduel.round.posterround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.posterround.PosterRound.Over;
import de.friendsduel.round.posterround.PosterRound.Playing;
import de.friendsduel.round.posterround.PosterRound.Poster;
import de.friendsduel.round.posterround.PosterRound.Unavailable;
import de.friendsduel.round.posterround.tmdb.Movie;
import de.friendsduel.round.posterround.tmdb.MoviePool;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnTmdbApiKey
class PosterRoundType implements RoundType<PosterRoundSettings, PosterRound> {

  private static final Duration UNAVAILABLE_NOTICE = Duration.ofSeconds(5);

  private final MoviePool movies;

  PosterRoundType(MoviePool movies) {
    this.movies = movies;
  }

  @Override
  public String id() {
    return "posterRound";
  }

  @Override
  public String name() {
    return "Filmplakate";
  }

  @Override
  public PosterRoundSettings defaultSettings() {
    return new PosterRoundSettings(
        5, PosterReveal.PIXELS, 30, true, 20, 4, PosterMovies.POPULAR, null, null);
  }

  @Override
  public Class<PosterRoundSettings> settingsType() {
    return PosterRoundSettings.class;
  }

  @Override
  public Class<PosterRound> stateType() {
    return PosterRound.class;
  }

  @Override
  public PosterRound start(PosterRoundSettings settings, RoundStart start) {
    List<Movie> picked = movies.pick(selectionOf(settings), settings.posterCount(), start.seed());
    if (picked.isEmpty()) {
      return new Unavailable(new TimeLimit(start.at(), start.at().plus(UNAVAILABLE_NOTICE)));
    }
    return new Playing(
        picked.stream()
            .map(movie ->
                new Poster(movie.id(), movie.title(), movie.originalTitle(), movie.posterPath()))
            .toList());
  }

  @Override
  public RoundStep<PosterRound> handle(PosterRound state, RoundEvent event) {
    return state instanceof Unavailable && event instanceof TimeUp
        ? RoundStep.withoutEffects(new Over())
        : RoundStep.withoutEffects(state);
  }

  @Override
  public boolean allows(PosterRound state, Nickname player, RoundAction action) {
    return false;
  }

  @Override
  public PosterRoundView viewFor(PosterRound state, Viewer viewer) {
    return switch (state) {
      case Unavailable unavailable -> new PosterRoundView(PosterPhase.UNAVAILABLE, 0);
      case Playing playing -> new PosterRoundView(PosterPhase.REVEALING, playing.posters().size());
      case Over over -> new PosterRoundView(PosterPhase.UNAVAILABLE, 0);
    };
  }

  @Override
  public Optional<TimeLimit> timeLimit(PosterRound state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.of(unavailable.timeLimit());
      case Playing playing -> Optional.empty();
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PosterRound state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.empty();
      case Playing playing -> Optional.empty();
      case Over over -> Optional.of(Map.of());
    };
  }

  private static MovieSelection selectionOf(PosterRoundSettings settings) {
    return switch (settings.movies()) {
      case POPULAR -> new MovieSelection.Popular();
      case DECADE -> new MovieSelection.Decade(Objects.requireNonNull(settings.decade()));
      case GENRE -> new MovieSelection.Genre(Objects.requireNonNull(settings.genre()));
    };
  }
}

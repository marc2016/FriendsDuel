package de.friendsduel.round.posterround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.posterround.PosterRound.Over;
import de.friendsduel.round.posterround.PosterRound.Playing;
import de.friendsduel.round.posterround.PosterRound.Poster;
import de.friendsduel.round.posterround.PosterRound.Resolved;
import de.friendsduel.round.posterround.PosterRound.Revealing;
import de.friendsduel.round.posterround.PosterRound.Unavailable;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterUnsolved;
import de.friendsduel.round.posterround.tmdb.Movie;
import de.friendsduel.round.posterround.tmdb.MoviePool;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import de.friendsduel.round.posterround.tmdb.PosterImage;
import de.friendsduel.round.posterround.tmdb.PosterImageTokens;
import de.friendsduel.round.posterround.tmdb.PosterImages;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnTmdbApiKey
class PosterRoundType implements RoundType<PosterRoundSettings, PosterRound> {

  private static final Duration UNAVAILABLE_NOTICE = Duration.ofSeconds(5);
  private static final Duration OVERTIME = Duration.ofSeconds(10);
  private static final Duration RESOLUTION = Duration.ofSeconds(5);
  private static final PosterRoundView NO_POSTER =
      new PosterRoundView(PosterPhase.UNAVAILABLE, 0, 0, null, 0, null, 0, null);
  private static final String IMAGE_PATH = "/poster-images/";

  private final MoviePool movies;
  private final PosterImageTokens tokens;
  private final PosterImages images;

  PosterRoundType(MoviePool movies, PosterImageTokens tokens, PosterImages images) {
    this.movies = movies;
    this.tokens = tokens;
    this.images = images;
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
    var tileSeeds = new Random(start.seed());
    List<Poster> posters =
        picked.stream()
            .map(movie ->
                new Poster(
                    movie.id(),
                    movie.title(),
                    movie.originalTitle(),
                    movie.posterPath(),
                    tileSeeds.nextLong()))
            .toList();
    images.preload(posters.stream().map(poster -> imageOf(poster, settings.reveal(), 0)).toList());
    return new Playing(settings, posters, 0, Revealing.beginningAt(start.at()));
  }

  @Override
  public RoundStep<PosterRound> handle(PosterRound state, RoundEvent event) {
    return switch (state) {
      case Unavailable unavailable when event instanceof TimeUp ->
          RoundStep.withoutEffects(new Over());
      case Playing playing -> playing(playing, event);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<PosterRound> playing(Playing playing, RoundEvent event) {
    return switch (event) {
      case WakeUp wakeUp when playing.phase() instanceof Revealing revealing ->
          RoundStep.withoutEffects(
              playing.in(revealing.at(wakeUp.at(), playing.settings().secondsUntilSharp())));
      case TimeUp timeUp when playing.phase() instanceof Revealing ->
          new RoundStep<>(
              playing.in(new Resolved(new TimeLimit(timeUp.at(), timeUp.at().plus(RESOLUTION)))),
              List.of(new ForEveryone(new PosterUnsolved(playing.poster().title()))));
      case TimeUp timeUp when playing.phase() instanceof Resolved ->
          RoundStep.withoutEffects(playing.isLastPoster() ? new Over() : playing.next(timeUp.at()));
      default -> RoundStep.withoutEffects(playing);
    };
  }

  @Override
  public boolean allows(PosterRound state, Nickname player, RoundAction action) {
    return false;
  }

  @Override
  public PosterRoundView viewFor(PosterRound state, Viewer viewer) {
    return switch (state) {
      case Unavailable unavailable -> NO_POSTER;
      case Playing playing -> viewOf(playing);
      case Over over -> NO_POSTER;
    };
  }

  @Override
  public Optional<TimeLimit> timeLimit(PosterRound state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.of(unavailable.timeLimit());
      case Playing playing -> Optional.of(timeLimitOf(playing));
      case Over over -> Optional.empty();
    };
  }

  private static TimeLimit timeLimitOf(Playing playing) {
    return switch (playing.phase()) {
      case Revealing revealing ->
          new TimeLimit(
              revealing.revealStartedAt(),
              revealing
                  .revealStartedAt()
                  .plusSeconds(playing.settings().secondsUntilSharp())
                  .plus(OVERTIME));
      case Resolved resolved -> resolved.timeLimit();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(PosterRound state) {
    return state instanceof Playing playing && playing.phase() instanceof Revealing revealing
        ? Reveal.nextStageAfter(revealing.stage(), playing.settings().secondsUntilSharp())
            .map(revealing.revealStartedAt()::plus)
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PosterRound state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.empty();
      case Playing playing -> Optional.empty();
      case Over over -> Optional.of(Map.of());
    };
  }

  private PosterRoundView viewOf(Playing playing) {
    PosterReveal reveal = playing.settings().reveal();
    Poster poster = playing.poster();
    return switch (playing.phase()) {
      case Revealing revealing ->
          new PosterRoundView(
              PosterPhase.REVEALING,
              playing.current() + 1,
              playing.posters().size(),
              imageUrlOf(poster, reveal, revealing.stage()),
              revealing.stage(),
              reveal,
              Reveal.pointsAt(revealing.stage()),
              null);
      case Resolved resolved ->
          new PosterRoundView(
              PosterPhase.RESOLVED,
              playing.current() + 1,
              playing.posters().size(),
              imageUrlOf(poster, reveal, Reveal.SHARP),
              Reveal.SHARP,
              reveal,
              0,
              new PosterSolution(poster.title(), poster.originalTitle()));
    };
  }

  private String imageUrlOf(Poster poster, PosterReveal reveal, int stage) {
    return IMAGE_PATH + tokens.tokenFor(imageOf(poster, reveal, stage));
  }

  private static PosterImage imageOf(Poster poster, PosterReveal reveal, int stage) {
    return new PosterImage(poster.tmdbId(), poster.posterPath(), reveal, stage, poster.tileSeed());
  }

  private static MovieSelection selectionOf(PosterRoundSettings settings) {
    return switch (settings.movies()) {
      case POPULAR -> new MovieSelection.Popular();
      case DECADE -> new MovieSelection.Decade(Objects.requireNonNull(settings.decade()));
      case GENRE -> new MovieSelection.Genre(Objects.requireNonNull(settings.genre()));
    };
  }
}

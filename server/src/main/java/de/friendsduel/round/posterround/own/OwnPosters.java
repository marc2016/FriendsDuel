package de.friendsduel.round.posterround.own;

import static java.util.stream.Collectors.toUnmodifiableMap;

import de.friendsduel.round.posterround.PosterGenre;
import de.friendsduel.round.posterround.tmdb.Movie;
import de.friendsduel.round.posterround.tmdb.MoviePicker;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** The movies with a poster drawn for this game, see scripts/posters. They need no TMDB. */
@Component
public class OwnPosters {

  private static final String FOLDER = "/posters/";

  // TMDB's paths begin with a slash. All paths are equally long, so that not even the length of an
  // image address tells anything about the movie.
  private static final String PATH = "own:%03d";

  private final List<OwnMovie> movies = readMovies();
  private final Map<String, String> imagesByPath =
      movies.stream().collect(toUnmodifiableMap(OwnMovie::path, OwnMovie::image));
  private final MoviePicker picker;

  public OwnPosters(Clock clock) {
    this.picker = new MoviePicker(clock);
  }

  public List<Movie> pick(MovieSelection selection, int count, long seed) {
    return picker.pick(matching(selection), count, seed);
  }

  public List<Movie> distractorsFor(
      Movie movie, List<Movie> round, MovieSelection selection, int count, long seed) {
    return MoviePicker.distractorsFor(
        movie, round, matching(selection), matching(new MovieSelection.Popular()), count, seed);
  }

  public List<Movie> matching(MovieSelection selection) {
    return movies.stream()
        .filter(movie ->
            switch (selection) {
              case MovieSelection.Popular popular -> true;
              case MovieSelection.Decade decade -> movie.year() / 10 * 10 == decade.firstYear();
              case MovieSelection.Genre genre -> movie.genres().contains(genre.genre());
            })
        .map(OwnMovie::asMovie)
        .toList();
  }

  /** The drawn poster behind the path, empty for a poster that is not our own. */
  public Optional<byte[]> imageAt(String posterPath) {
    return Optional.ofNullable(imagesByPath.get(posterPath))
        .map(image -> read("images/" + image + ".png"));
  }

  private static List<OwnMovie> readMovies() {
    return JsonMapper.shared().readValue(read("movies.json"), new TypeReference<>() {});
  }

  private static byte[] read(String name) {
    try (InputStream file = OwnPosters.class.getResourceAsStream(FOLDER + name)) {
      return Objects.requireNonNull(file, name).readAllBytes();
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }

  private record OwnMovie(
      int id,
      String image,
      String title,
      String originalTitle,
      List<String> alsoAccepted,
      int year,
      Set<PosterGenre> genres) {

    String path() {
      return PATH.formatted(id);
    }

    Movie asMovie() {
      return new Movie(id, title, originalTitle, path(), alsoAccepted);
    }
  }
}

package de.friendsduel.round.posterround.own;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.round.posterround.PosterGenre;
import de.friendsduel.round.posterround.TitleMatcher;
import de.friendsduel.round.posterround.tmdb.Movie;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.EnumSource.Mode;
import org.junit.jupiter.params.provider.ValueSource;

class OwnPostersTest {

  private static final MovieSelection EVERY_MOVIE = new MovieSelection.Popular();

  private final OwnPosters posters = new OwnPosters(new ArtificialTime());

  @Test
  void thereAreAHundredDifferentMoviesEachWithAPosterInTheFormatOfTheGame() throws IOException {
    List<Movie> movies = posters.matching(EVERY_MOVIE);

    assertThat(movies).hasSize(100);
    assertThat(movies).extracting(Movie::id).doesNotHaveDuplicates();
    assertThat(movies).extracting(Movie::title).doesNotHaveDuplicates();
    for (Movie movie : movies) {
      var image =
          ImageIO.read(new ByteArrayInputStream(posters.imageAt(movie.posterPath()).orElseThrow()));
      assertThat(image.getWidth()).as(movie.title()).isEqualTo(100);
      assertThat(image.getHeight()).as(movie.title()).isEqualTo(150);
    }
  }

  @Test
  void noAddressOfAPosterTellsMoreThanAnotherByItsLength() {
    assertThat(posters.matching(EVERY_MOVIE))
        .extracting(movie -> movie.posterPath().length())
        .containsOnly("own:001".length());
  }

  @Test
  void noTitleIsTakenForAnotherMovie() {
    List<Movie> movies = posters.matching(EVERY_MOVIE);
    for (Movie movie : movies) {
      for (Movie other : movies) {
        if (movie != other) {
          assertThat(
                  TitleMatcher.mightBeTakenFor(movie.title(), other.title(), other.originalTitle()))
              .as("%s for %s", movie.title(), other.title())
              .isFalse();
        }
      }
    }
  }

  @ParameterizedTest
  @ValueSource(ints = {1960, 1970, 1980, 1990, 2000, 2010, 2020})
  void everyDecadeFillsARoundOfFivePosters(int decade) {
    assertThat(posters.matching(new MovieSelection.Decade(decade))).hasSizeGreaterThanOrEqualTo(5);
  }

  @ParameterizedTest
  @EnumSource(mode = Mode.EXCLUDE, names = "WAR")
  void everyGenreButWarHasPosters(PosterGenre genre) {
    assertThat(posters.matching(new MovieSelection.Genre(genre))).isNotEmpty();
  }

  @Test
  void aSecondRoundShowsOtherMoviesThanTheFirst() {
    List<Movie> first = posters.pick(EVERY_MOVIE, 10, 1);
    List<Movie> second = posters.pick(EVERY_MOVIE, 10, 1);

    assertThat(first).hasSize(10).doesNotContainAnyElementsOf(second);
  }

  @Test
  void theHelpFillsUpWithOtherMoviesWhenAGenreHasTooFew() {
    var westerns = new MovieSelection.Genre(PosterGenre.WESTERN);
    List<Movie> round = posters.pick(westerns, 1, 1);

    assertThat(posters.distractorsFor(round.getFirst(), round, westerns, 5, 1))
        .hasSize(5)
        .doesNotContainAnyElementsOf(round);
  }

  @Test
  void aPathOfTmdbIsNoneOfOurOwn() {
    assertThat(posters.imageAt("/poster-1.jpg")).isEmpty();
  }
}

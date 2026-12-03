package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.PosterGenre;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

class TmdbClientTest {

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final TmdbClient client = new TmdbClient("test-key", tmdb.apiUrl());

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void asksForPopularMoviesInGermanWithoutMoviesForAdultsAndReturnsThem() {
    tmdb.offerPopular(List.of(FakeTmdb.movie(1), FakeTmdb.movie(2)));

    List<Movie> movies = client.discover(new MovieSelection.Popular(), 1);

    assertThat(movies)
        .containsExactly(
            new Movie(1, "Film 1", "Movie 1", "/poster-1.jpg"),
            new Movie(2, "Film 2", "Movie 2", "/poster-2.jpg"));
    assertThat(tmdb.discoverQueries().getFirst())
        .containsEntry("api_key", "test-key")
        .containsEntry("language", "de-DE")
        .containsEntry("sort_by", "popularity.desc")
        .containsEntry("include_adult", "false")
        .containsEntry("include_video", "false")
        .containsEntry("vote_count.gte", "500")
        .containsEntry("page", "1")
        .doesNotContainKeys("with_genres", "primary_release_date.gte");
  }

  @Test
  void leavesOutMoviesWithoutPosterOrTitle() {
    tmdb.offerPopular(
        List.of(
            new FakeTmdb.Movie(1, "Film 1", "Movie 1", null),
            new FakeTmdb.Movie(2, null, "Movie 2", "/poster-2.jpg"),
            FakeTmdb.movie(3)));

    assertThat(client.discover(new MovieSelection.Popular(), 1))
        .extracting(Movie::id)
        .containsExactly(3);
  }

  @Test
  void asksForMoviesOfAGenreByItsTmdbId() {
    tmdb.offerGenre(27, List.of(FakeTmdb.movie(7)));

    List<Movie> movies = client.discover(new MovieSelection.Genre(PosterGenre.HORROR), 2);

    assertThat(movies).isEmpty();
    assertThat(tmdb.discoverQueries().getFirst())
        .containsEntry("with_genres", "27")
        .containsEntry("page", "2")
        .containsEntry("language", "de-DE")
        .containsEntry("sort_by", "popularity.desc")
        .containsEntry("include_adult", "false");
    assertThat(client.discover(new MovieSelection.Genre(PosterGenre.HORROR), 1))
        .extracting(Movie::id)
        .containsExactly(7);
  }

  @Test
  void asksForMoviesOfADecadeByTheirFirstReleaseDate() {
    tmdb.offerDecade(1980, List.of(FakeTmdb.movie(8)));

    List<Movie> movies = client.discover(new MovieSelection.Decade(1980), 1);

    assertThat(movies).extracting(Movie::id).containsExactly(8);
    assertThat(tmdb.discoverQueries().getFirst())
        .containsEntry("primary_release_date.gte", "1980-01-01")
        .containsEntry("primary_release_date.lte", "1989-12-31")
        .containsEntry("language", "de-DE")
        .containsEntry("sort_by", "popularity.desc")
        .containsEntry("include_adult", "false")
        .doesNotContainKey("with_genres");
  }

  @Test
  void sendsAReadAccessTokenAsBearerInsteadOfAsParameter() {
    var withToken =
        new TmdbClient("eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJ4In0.c2lnbmF0dXJl", tmdb.apiUrl());

    withToken.discover(new MovieSelection.Popular(), 1);

    assertThat(tmdb.requestHeaders().getFirst())
        .containsEntry("Authorization", "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJ4In0.c2lnbmF0dXJl");
    assertThat(tmdb.discoverQueries().getFirst()).doesNotContainKey("api_key");
  }
}

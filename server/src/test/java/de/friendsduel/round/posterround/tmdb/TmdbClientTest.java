package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.PosterGenre;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClientException;

class TmdbClientTest {

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final TmdbClient client =
      new TmdbClient(TestSiteSettings.withTmdbApiKey("test-key"), tmdb.apiUrl(), tmdb.imageUrl());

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
  void prefersTheBestRatedPosterWithoutLanguageWhichMostlyHasNoTitleOnIt() {
    tmdb.offerPosters(
        603,
        List.of(
            new FakeTmdb.Poster("/with-title.jpg", "de", 9.0),
            new FakeTmdb.Poster("/textless-good.jpg", null, 5.5),
            new FakeTmdb.Poster("/textless-best.jpg", null, 6.1)));

    assertThat(client.textlessPosterPath(603)).contains("/textless-best.jpg");
    assertThat(tmdb.imagesQueries().getFirst())
        .containsEntry("api_key", "test-key")
        .containsEntry("include_image_language", "null");
  }

  @Test
  void loadsAPosterInWidthFiveHundredFromTheImageAddressAsItsCompressedBytes() throws IOException {
    byte[] poster = client.poster("/poster-603.jpg");

    assertThat(poster).startsWith((byte) 0xff, (byte) 0xd8);
    assertThat(ImageIO.read(new ByteArrayInputStream(poster)).getWidth())
        .isEqualTo(FakeTmdb.POSTER_WIDTH);
    assertThat(tmdb.imageRequests()).containsExactly("/t/p/w500/poster-603.jpg");
  }

  @Test
  void aPosterOfMoreThanTwoMegabytesIsNotLoaded() {
    tmdb.offerOversizedPoster("/huge.jpg");

    assertThatThrownBy(() -> client.poster("/huge.jpg")).isInstanceOf(RestClientException.class);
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
  void skipsAnEmptyEntryInTheResults() {
    tmdb.offerPopular(List.of(FakeTmdb.movie(3)));
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING_WITH_AN_EMPTY_ENTRY);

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
        new TmdbClient(
            TestSiteSettings.withTmdbApiKey("eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJ4In0.c2lnbmF0dXJl"),
            tmdb.apiUrl(),
            tmdb.imageUrl());

    withToken.discover(new MovieSelection.Popular(), 1);

    assertThat(tmdb.requestHeaders().getFirst())
        .containsEntry("Authorization", "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJ4In0.c2lnbmF0dXJl");
    assertThat(tmdb.discoverQueries().getFirst()).doesNotContainKey("api_key");
  }

  @Test
  void withoutAKeyNoRequestReachesTheApi() {
    var withoutKey =
        new TmdbClient(TestSiteSettings.withTmdbApiKey(""), tmdb.apiUrl(), tmdb.imageUrl());

    assertThatThrownBy(() -> withoutKey.discover(new MovieSelection.Popular(), 1))
        .isInstanceOf(RestClientException.class);
    assertThatThrownBy(() -> withoutKey.textlessPosterPath(603))
        .isInstanceOf(RestClientException.class);

    assertThat(tmdb.discoverQueries()).isEmpty();
    assertThat(tmdb.imagesQueries()).isEmpty();
  }

  @Test
  void sendsAKeyWithBracesAsItIsInsteadOfReadingItAsTemplate() {
    var withBraces =
        new TmdbClient(TestSiteSettings.withTmdbApiKey("ab{cd}ef"), tmdb.apiUrl(), tmdb.imageUrl());

    withBraces.discover(new MovieSelection.Popular(), 1);
    withBraces.textlessPosterPath(603);

    assertThat(tmdb.discoverQueries().getFirst()).containsEntry("api_key", "ab{cd}ef");
    assertThat(tmdb.imagesQueries().getFirst()).containsEntry("api_key", "ab{cd}ef");
  }

  @Test
  void aKeyTmdbAnswersWithOkIsAccepted() {
    assertThat(client.check(FakeTmdb.ACCEPTED_KEY)).isEqualTo(TmdbClient.KeyCheck.ACCEPTED);
    assertThat(tmdb.authenticationRequests()).isEqualTo(1);
  }

  @Test
  void aReadAccessTokenTmdbAnswersWithOkIsAcceptedAndWasSentAsBearer() {
    String token = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJ5In0.c2lnbmF0dXJl";
    tmdb.acceptKey(token);

    assertThat(client.check(token)).isEqualTo(TmdbClient.KeyCheck.ACCEPTED);
    assertThat(tmdb.requestHeaders())
        .singleElement()
        .satisfies(
            headers -> assertThat(headers).containsEntry("Authorization", "Bearer " + token));
  }

  @Test
  void aKeyTmdbAnswersWithUnauthorizedIsRejected() {
    assertThat(client.check("wrong-key")).isEqualTo(TmdbClient.KeyCheck.REJECTED);
  }

  @Test
  void anUnexpectedStatusCountsAsUnreachable() {
    tmdb.switchTo(FakeTmdb.Mode.FAILING);

    assertThat(client.check(FakeTmdb.ACCEPTED_KEY)).isEqualTo(TmdbClient.KeyCheck.UNREACHABLE);
  }

  @Test
  void anUnreachableTmdbCountsAsUnreachable() {
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);

    assertThat(client.check(FakeTmdb.ACCEPTED_KEY)).isEqualTo(TmdbClient.KeyCheck.UNREACHABLE);
  }
}

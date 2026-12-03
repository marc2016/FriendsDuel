package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.ArtificialTime;
import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.PosterGenre;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class MoviePoolTest {

  private static final MovieSelection POPULAR = new MovieSelection.Popular();

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final ArtificialTime time = new ArtificialTime();

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void aRoundOfFivePostersShowsFiveDifferentMovies() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    MoviePool pool = loadedPool();

    List<Movie> picked = pool.pick(POPULAR, 5, 42);

    assertThat(picked).extracting(Movie::id).containsExactlyInAnyOrder(1, 2, 3, 4, 5);
  }

  @Test
  void withOnlyThreeMatchingMoviesARoundOfFivePostersShowsThoseThree() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    MoviePool pool = loadedPool();

    List<Movie> picked = pool.pick(POPULAR, 5, 42);

    assertThat(picked).extracting(Movie::id).containsExactlyInAnyOrder(1, 2, 3);
  }

  @Test
  void twoRoundsInARowWithTheSameChoiceOfMoviesShowNoMovieTwice() {
    tmdb.offerPopular(FakeTmdb.movies(1, 20));
    MoviePool pool = loadedPool();

    List<Movie> first = pool.pick(POPULAR, 5, 1);
    List<Movie> second = pool.pick(POPULAR, 5, 2);

    assertThat(second).hasSize(5).doesNotContainAnyElementsOf(first);
  }

  @Test
  void aMovieShownMoreThanADayAgoCountsAsNotShownLately() {
    tmdb.offerPopular(FakeTmdb.movies(1, 10));
    MoviePool pool = loadedPool();
    List<Movie> first = pool.pick(POPULAR, 5, 1);

    time.advanceBy(Duration.ofHours(25));

    assertThat(pool.pick(POPULAR, 5, 1)).isEqualTo(first);
  }

  @Test
  void picksTheMoviesOfADecadeOrAGenreFromTheirOwnLists() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.offerDecade(1980, FakeTmdb.movies(101, 5));
    tmdb.offerGenre(27, FakeTmdb.movies(201, 5));
    MoviePool pool = loadedPool();

    assertThat(pool.pick(new MovieSelection.Decade(1980), 5, 1))
        .extracting(Movie::id)
        .containsExactlyInAnyOrder(101, 102, 103, 104, 105);
    assertThat(pool.pick(new MovieSelection.Genre(PosterGenre.HORROR), 5, 1))
        .extracting(Movie::id)
        .containsExactlyInAnyOrder(201, 202, 203, 204, 205);
  }

  @Test
  void whenTmdbIsUnreachableThePoolStaysEmptyAndTheLogSaysSo(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);

    MoviePool pool = loadedPool();

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    assertThat(log).contains("TMDB is unreachable");
  }

  @Test
  void afterAFailedLoadThePoolTriesAgainFiveMinutesLater() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);
    MoviePool pool = loadedPool();
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING);

    time.advanceBy(Duration.ofMinutes(4));
    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    time.advanceBy(Duration.ofMinutes(1));

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
  }

  @Test
  void thePoolRenewsItsMoviesOnceADay() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    MoviePool pool = loadedPool();
    tmdb.offerPopular(FakeTmdb.movies(11, 5));

    time.advanceBy(Duration.ofHours(23));
    assertThat(pool.pick(POPULAR, 5, 1)).extracting(Movie::id).containsOnly(1, 2, 3, 4, 5);
    time.advanceBy(Duration.ofHours(1));

    assertThat(pool.pick(POPULAR, 5, 1)).extracting(Movie::id).containsOnly(11, 12, 13, 14, 15);
  }

  @Test
  void whenTmdbRejectsTheKeyThePoolStaysEmptyAndTheLogNamesTheKeySetting(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.REJECTING_THE_KEY);

    MoviePool pool = loadedPool();

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    assertThat(log).contains("TMDB rejected the API key").contains("FRIENDSDUEL_TMDB_API_KEY");
  }

  @Test
  void whenTmdbFailsThePoolKeepsWhatItHadAndTriesAgainFiveMinutesLater(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    MoviePool pool = loadedPool();
    tmdb.switchTo(FakeTmdb.Mode.FAILING);

    time.advanceBy(Duration.ofHours(24));

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
    assertThat(log).contains("TMDB failed");
    tmdb.offerPopular(FakeTmdb.movies(11, 5));
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING);
    time.advanceBy(Duration.ofMinutes(5));
    assertThat(pool.pick(POPULAR, 5, 1)).extracting(Movie::id).containsOnly(11, 12, 13, 14, 15);
  }

  @Test
  void aPickFromAnEmptyPoolStartsALoadRightAway() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);
    MoviePool pool = loadedPool();
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING);

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    time.advanceBy(Duration.ZERO);

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
  }

  @Test
  void aLoadStartedByAPickReplacesThePlannedRetryInsteadOfAddingToIt() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);
    MoviePool pool = loadedPool();
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING);
    pool.pick(POPULAR, 5, 1);
    pool.pick(POPULAR, 5, 2);
    time.advanceBy(Duration.ZERO);
    int requestsAfterLoading = tmdb.discoverQueries().size();

    time.advanceBy(Duration.ofHours(1));

    assertThat(tmdb.discoverQueries()).hasSize(requestsAfterLoading);
  }

  @Test
  void aMovieThatTmdbRepeatsOnALaterPageAppearsOnlyOnceInARound() {
    tmdb.answerWithPagesOf(3);
    tmdb.offerPopular(
        List.of(
            FakeTmdb.movie(1),
            FakeTmdb.movie(2),
            FakeTmdb.movie(3),
            FakeTmdb.movie(1),
            FakeTmdb.movie(4),
            FakeTmdb.movie(5),
            FakeTmdb.movie(1),
            FakeTmdb.movie(2),
            FakeTmdb.movie(3)));
    MoviePool pool = loadedPool();

    List<Movie> picked = pool.pick(POPULAR, 5, 1);

    assertThat(picked).extracting(Movie::id).containsExactlyInAnyOrder(1, 2, 3, 4, 5);
  }

  @Test
  void aPickFromTheOnlyEmptyListReloadsJustThatList() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    MoviePool pool = loadedPool();
    tmdb.offerDecade(1980, FakeTmdb.movies(101, 5));
    int requestsBefore = tmdb.discoverQueries().size();

    assertThat(pool.pick(new MovieSelection.Decade(1980), 5, 1)).isEmpty();
    time.advanceBy(Duration.ZERO);

    assertThat(tmdb.discoverQueries().subList(requestsBefore, tmdb.discoverQueries().size()))
        .hasSize(3)
        .allSatisfy(
            query -> assertThat(query).containsEntry("primary_release_date.gte", "1980-01-01"));
    assertThat(pool.pick(new MovieSelection.Decade(1980), 5, 1)).hasSize(5);
  }

  @ParameterizedTest
  @EnumSource(
      value = FakeTmdb.Mode.class,
      names = {"ANSWERING_WITH_AN_EMPTY_BODY", "ANSWERING_WITHOUT_RESULTS"})
  void anAnswerWithoutResultsCountsAsAFailureAndThePoolTriesAgainFiveMinutesLater(
      FakeTmdb.Mode brokenAnswer, CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(brokenAnswer);
    MoviePool pool = loadedPool();
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING);

    assertThat(log).contains("TMDB failed");
    time.advanceBy(Duration.ofMinutes(5));

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
  }

  @Test
  void anEmptyEntryAmongTheResultsIsSkippedAndTheOtherMoviesAreLoaded(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING_WITH_AN_EMPTY_ENTRY);
    MoviePool pool = loadedPool();

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
    assertThat(log).doesNotContain("TMDB failed");
  }

  @Test
  void aPickFromAnEmptyListAfterThePoolWasClosedDoesNotThrow() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    var pool = new MoviePool(new TmdbClient("test-key", tmdb.apiUrl(), tmdb.imageUrl()), time);
    await().until(() -> !pool.pick(POPULAR, 1, 1).isEmpty());
    pool.close();

    assertThat(pool.pick(new MovieSelection.Decade(1980), 5, 1)).isEmpty();
  }

  private MoviePool loadedPool() {
    return MoviePools.loadedFrom(tmdb, time);
  }
}

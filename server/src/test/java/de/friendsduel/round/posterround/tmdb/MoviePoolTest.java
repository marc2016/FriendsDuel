package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.ArtificialTime;
import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.PosterGenre;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Stream;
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
  void whenTmdbIsUnreachableThePoolStaysEmptyAndTheLogSaysSoWithoutAddressOrKey(
      CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);

    MoviePool pool = loadedPool();

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    assertThat(log)
        .contains("TMDB is unreachable")
        .doesNotContain(tmdb.apiUrl())
        .doesNotContain("test-key");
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
  void whenTmdbRejectsTheKeyThePoolStaysEmptyAndTheLogPointsToTheSiteAdminArea(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.REJECTING_THE_KEY);

    MoviePool pool = loadedPool();

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    assertThat(log).contains("TMDB rejected the API key").contains("site admin area");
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
  void anUnexpectedFailureWhileLoadingCountsAsAFailureAndThePoolTriesAgainFiveMinutesLater(
      CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    var failing = new AtomicBoolean(true);
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var client =
        new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl()) {
          @Override
          public List<Movie> discover(MovieSelection selection, int page) {
            if (failing.get()) {
              throw new IllegalStateException("unexpected");
            }
            return super.discover(selection, page);
          }
        };
    var pool = new MoviePool(client, settings, time, time);
    time.advanceBy(Duration.ZERO);
    failing.set(false);

    assertThat(log).contains("Loading movies for posters failed unexpectedly");
    time.advanceBy(Duration.ofMinutes(5));

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
  }

  @Test
  void anEmptyEntryAmongTheResultsIsSkippedAndTheOtherMoviesAreLoaded(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.switchTo(FakeTmdb.Mode.ANSWERING_WITH_AN_EMPTY_ENTRY);
    MoviePool pool = loadedPool();

    assertThat(pool.pick(POPULAR, 5, 1)).hasSize(5);
    assertThat(linesOfThisTest(log)).noneMatch(line -> line.contains("TMDB failed"));
  }

  @Test
  void aPickFromAnEmptyListAfterThePoolWasClosedDoesNotThrow() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.offerGenre(10402, FakeTmdb.movies(301, 5));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var pool =
        new MoviePool(new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl()), settings, time);
    await().until(() -> !pool.pick(new MovieSelection.Genre(PosterGenre.MUSIC), 1, 1).isEmpty());
    pool.close();

    assertThat(pool.pick(new MovieSelection.Decade(1980), 5, 1)).isEmpty();
  }

  @Test
  void theHelpOfAPosterOffersOtherMoviesOfTheSameListButNoOtherPosterOfTheRound() {
    tmdb.offerPopular(FakeTmdb.movies(1, 10));
    MoviePool pool = loadedPool();
    List<Movie> round = pool.pick(POPULAR, 3, 1);

    List<Movie> distractors = pool.distractorsFor(round.getFirst(), round, POPULAR, 3, 1);

    assertThat(distractors)
        .hasSize(3)
        .doesNotHaveDuplicates()
        .doesNotContainAnyElementsOf(round)
        .allSatisfy(movie -> assertThat(movie.id()).isBetween(1, 10));
  }

  @Test
  void theHelpOffersNoMovieWithTheSameMainTitleAsThePoster() {
    var poster =
        new FakeTmdb.Movie(1, "Star Wars: Eine neue Hoffnung", "Star Wars", "/poster-1.jpg");
    var sameMainTitle =
        new FakeTmdb.Movie(
            2,
            "Star Wars: Das Imperium schlägt zurück",
            "The Empire Strikes Back",
            "/poster-2.jpg");
    tmdb.offerPopular(List.of(poster, sameMainTitle, FakeTmdb.movie(3), FakeTmdb.movie(4)));
    MoviePool pool = loadedPool();
    List<Movie> round = pool.pick(POPULAR, 4, 1).stream().filter(movie -> movie.id() == 1).toList();

    List<Movie> distractors = pool.distractorsFor(round.getFirst(), round, POPULAR, 3, 1);

    assertThat(distractors).extracting(Movie::id).containsExactlyInAnyOrder(3, 4);
  }

  @Test
  void theHelpOffersNoMovieWhoseTitleWouldCountAsTheRightOne() {
    var poster = new FakeTmdb.Movie(1, "Alien: Covenant", "Alien: Covenant", "/poster-1.jpg");
    var almostTheSame =
        new FakeTmdb.Movie(2, "Aliens: Covenant", "Aliens: Covenant", "/poster-2.jpg");
    tmdb.offerPopular(List.of(poster, almostTheSame, FakeTmdb.movie(3), FakeTmdb.movie(4)));
    MoviePool pool = loadedPool();
    List<Movie> round = pool.pick(POPULAR, 4, 1).stream().filter(movie -> movie.id() == 1).toList();

    List<Movie> distractors = pool.distractorsFor(round.getFirst(), round, POPULAR, 3, 1);

    assertThat(distractors).extracting(Movie::id).containsExactlyInAnyOrder(3, 4);
  }

  @Test
  void theHelpOffersEachTitleOnlyOnceEvenIfTwoMoviesShareIt() {
    var original = new FakeTmdb.Movie(2, "Ben Hur", "Ben-Hur", "/poster-2.jpg");
    var remake = new FakeTmdb.Movie(3, "Ben Hur", "Ben-Hur", "/poster-3.jpg");
    tmdb.offerPopular(List.of(FakeTmdb.movie(1), original, remake));
    MoviePool pool = loadedPool();
    List<Movie> round = pool.pick(POPULAR, 3, 1).stream().filter(movie -> movie.id() == 1).toList();

    List<Movie> distractors = pool.distractorsFor(round.getFirst(), round, POPULAR, 3, 1);

    assertThat(distractors).extracting(Movie::title).containsExactly("Ben Hur");
  }

  @Test
  void whenItsOwnListHasTooFewMoviesTheHelpIsFilledUpWithPopularMovies() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    tmdb.offerDecade(
        1980,
        List.of(
            new FakeTmdb.Movie(
                101, "Zurück in die Zukunft", "Back to the Future", "/poster-101.jpg"),
            new FakeTmdb.Movie(102, "Die Goonies", "The Goonies", "/poster-102.jpg")));
    MoviePool pool = loadedPool();
    var eighties = new MovieSelection.Decade(1980);
    List<Movie> round =
        pool.pick(eighties, 2, 1).stream().filter(movie -> movie.id() == 101).toList();

    List<Movie> distractors = pool.distractorsFor(round.getFirst(), round, eighties, 3, 1);

    assertThat(distractors).hasSize(3).doesNotHaveDuplicates();
    assertThat(distractors).extracting(Movie::id).contains(102);
  }

  @Test
  void withoutAKeyThePoolLoadsNothingNeitherAtTheStartNorForAPickNorLater(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    MoviePool pool = loadedPoolWith(TestSiteSettings.withTmdbApiKey(""));

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    time.advanceBy(Duration.ofHours(25));

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    assertThat(tmdb.discoverQueries()).isEmpty();
    assertThat(linesOfThisTest(log)).noneMatch(line -> line.contains("TMDB"));
  }

  @Test
  void aReplacedKeyDiscardsTheMoviesAndLoadsThemAnewAtOnceWithTheNewKey() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("old-key");
    MoviePool pool = loadedPoolWith(settings);
    tmdb.offerPopular(FakeTmdb.movies(11, 5));

    settings.saveTmdbApiKey("new-key");
    pool.followTheTmdbKey();
    time.advanceBy(Duration.ZERO);

    assertThat(pool.pick(POPULAR, 5, 1)).extracting(Movie::id).containsOnly(11, 12, 13, 14, 15);
    assertThat(tmdb.discoverQueries().getLast()).containsEntry("api_key", "new-key");
  }

  @Test
  void aRemovedKeyDiscardsTheMoviesAndNoLoadFollowsNeitherForAPickNorLater(CapturedOutput log) {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    MoviePool pool = loadedPoolWith(settings);
    int requestsBefore = tmdb.discoverQueries().size();

    settings.removeTmdbApiKey();
    pool.followTheTmdbKey();
    time.advanceBy(Duration.ZERO);

    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    time.advanceBy(Duration.ofHours(25));
    assertThat(pool.pick(POPULAR, 5, 1)).isEmpty();
    assertThat(tmdb.discoverQueries()).hasSize(requestsBefore);
    assertThat(linesOfThisTest(log)).noneMatch(line -> line.contains("no movies loaded"));
  }

  @Test
  void moviesOfALoadStillRunningWhenTheKeyIsRemovedAreDiscarded() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var pool = new AtomicReference<MoviePool>();
    var client =
        new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl()) {
          @Override
          public List<Movie> discover(MovieSelection selection, int page) {
            List<Movie> movies = super.discover(selection, page);
            if (page == 3 && settings.tmdbApiKey().isPresent()) {
              settings.removeTmdbApiKey();
              pool.get().followTheTmdbKey();
            }
            return movies;
          }
        };
    pool.set(new MoviePool(client, settings, time, time));

    time.advanceBy(Duration.ZERO);

    assertThat(pool.get().pick(POPULAR, 5, 1)).isEmpty();
  }

  @Test
  void moviesOfALoadStillRunningWhenTheKeyIsReplacedAreNeverPicked() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var pool = new AtomicReference<MoviePool>();
    var client =
        new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl()) {
          @Override
          public List<Movie> discover(MovieSelection selection, int page) {
            List<Movie> movies = super.discover(selection, page);
            if (page == 3 && settings.tmdbApiKey().orElseThrow().equals("test-key")) {
              tmdb.offerPopular(FakeTmdb.movies(11, 5));
              settings.saveTmdbApiKey("other-key");
              pool.get().followTheTmdbKey();
            }
            return movies;
          }
        };
    pool.set(new MoviePool(client, settings, time, time));
    time.advanceBy(Duration.ZERO);

    assertThat(pool.get().pick(POPULAR, 5, 1)).extracting(Movie::id).doesNotContain(1, 2, 3, 4, 5);
    time.advanceBy(Duration.ZERO);

    assertThat(pool.get().pick(POPULAR, 5, 1))
        .extracting(Movie::id)
        .containsOnly(11, 12, 13, 14, 15);
  }

  @Test
  void aChangeOfAnotherSettingKeepsTheMoviesAndLoadsNothingAnew() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    MoviePool pool = loadedPoolWith(settings);
    int requestsBefore = tmdb.discoverQueries().size();

    settings.switchTestRound(true);
    pool.followTheTmdbKey();
    time.advanceBy(Duration.ZERO);

    assertThat(pool.pick(POPULAR, 5, 1)).extracting(Movie::id).containsOnly(1, 2, 3, 4, 5);
    assertThat(tmdb.discoverQueries()).hasSize(requestsBefore);
  }

  private MoviePool loadedPoolWith(SiteSettings settings) {
    var pool =
        new MoviePool(
            new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl()), settings, time, time);
    time.advanceBy(Duration.ZERO);
    return pool;
  }

  private MoviePool loadedPool() {
    return MoviePools.loadedFrom(tmdb, time);
  }

  // The pool loads on the thread of the test; others may still be writing for an earlier test.
  private static Stream<String> linesOfThisTest(CapturedOutput log) {
    String ownThread = " " + Thread.currentThread().getName() + "]";
    return log.getAll().lines().filter(line -> line.contains(ownThread));
  }
}

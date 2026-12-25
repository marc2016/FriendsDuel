package de.friendsduel.round.posterround;

import static de.friendsduel.round.posterround.PosterMovies.DECADE;
import static de.friendsduel.round.posterround.PosterMovies.GENRE;
import static de.friendsduel.round.posterround.PosterReveal.PIXELS;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.posterround.own.OwnPosters;
import de.friendsduel.round.posterround.tmdb.MoviePools;
import de.friendsduel.round.posterround.tmdb.PosterImage;
import de.friendsduel.round.posterround.tmdb.PosterImageTokens;
import de.friendsduel.round.posterround.tmdb.PosterImages;
import de.friendsduel.round.posterround.tmdb.TmdbClient;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class PosterRoundTypeTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final RoundStart ANNA_IN_RED_AND_BEN_IN_BLUE =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(new Nickname("Ben"))),
          Instant.EPOCH,
          7);

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final ArtificialTime time = new ArtificialTime();
  private final PosterImageTokens tokens = new PosterImageTokens();

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void withOnlyThreeMatchingMoviesARoundOfFivePostersPlaysThoseThree() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();

    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    PosterRoundView view = type.viewFor(round, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.posterCount()).isEqualTo(3);
  }

  @Test
  void aPosterBeginsAtStageZeroWorthFiftyPointsWithTheImageOfThatStage() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();

    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    PosterRoundView view = type.viewFor(round, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.posterNumber()).isEqualTo(1);
    assertThat(view.stage()).isZero();
    assertThat(view.revealMode()).isEqualTo(PIXELS);
    assertThat(view.pointsNow()).isEqualTo(50);
    PosterImage image = imageOf(view);
    assertThat(image.tmdbId()).isEqualTo(movieIdsOf(round).getFirst());
    assertThat(image.stage()).isZero();
    assertThat(image.reveal()).isEqualTo(PIXELS);
  }

  @Test
  void withThirtySecondsUntilSharpThePosterWakesUpEveryThreeSecondsForItsNextStageUntilSharp() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();
    var withoutHelp =
        new PosterRoundSettings(
            5, PIXELS, 30, false, 20, 4, PosterMovies.POPULAR, null, null, PosterSource.TMDB);
    PosterRound round = type.start(withoutHelp, ANNA_IN_RED_AND_BEN_IN_BLUE);

    for (int stage = 1; stage <= 10; stage++) {
      Instant nextStage = Instant.EPOCH.plusSeconds(3L * stage);
      assertThat(type.wakeUpAt(round)).contains(nextStage);
      round = type.handle(round, new WakeUp(nextStage)).state();
      assertThat(type.viewFor(round, new Viewer.Spectator()).stage()).isEqualTo(stage);
    }

    assertThat(type.wakeUpAt(round)).isEmpty();
    assertThat(imageOf(type.viewFor(round, new Viewer.Spectator())).stage()).isEqualTo(10);
  }

  @Test
  void eachNewStageThatLowersThePointsIsAShowMomentForEveryoneWithThePointsNow() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();
    var withoutHelp =
        new PosterRoundSettings(
            5, PIXELS, 30, false, 20, 4, PosterMovies.POPULAR, null, null, PosterSource.TMDB);
    PosterRound round = type.start(withoutHelp, ANNA_IN_RED_AND_BEN_IN_BLUE);

    RoundStep<PosterRound> stageOne = type.handle(round, new WakeUp(Instant.EPOCH.plusSeconds(3)));
    RoundStep<PosterRound> stageTwo =
        type.handle(stageOne.state(), new WakeUp(Instant.EPOCH.plusSeconds(6)));

    assertThat(stageOne.effects())
        .containsExactly(new ForEveryone(new PosterRoundEffect.PosterPointsDropped(46)));
    assertThat(stageTwo.effects())
        .containsExactly(new ForEveryone(new PosterRoundEffect.PosterPointsDropped(42)));
  }

  @Test
  void thePosterRunsUntilTenSecondsAfterItIsSharpWithoutATimeLimitOfItsOwnForEachStage() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();
    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);
    var wholePoster = new TimeLimit(Instant.EPOCH, Instant.EPOCH.plusSeconds(40));

    assertThat(type.timeLimit(round)).contains(wholePoster);
    PosterRound stageOne = type.handle(round, new WakeUp(Instant.EPOCH.plusSeconds(3))).state();
    assertThat(type.timeLimit(stageOne)).contains(wholePoster);
  }

  @Test
  void
      tenSecondsAfterThePosterIsSharpEveryoneSeesTheSharpPosterWithItsGermanTitleAndNobodyScores() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();
    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound.Poster first = ((PosterRound.Playing) round).posters().getFirst();

    RoundStep<PosterRound> unsolved = type.handle(round, new TimeUp(Instant.EPOCH.plusSeconds(40)));

    PosterRoundView view = type.viewFor(unsolved.state(), new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.RESOLVED);
    assertThat(view.solution())
        .isEqualTo(new PosterSolution(first.title(), first.originalTitle(), null, null, 0));
    assertThat(imageOf(view).stage()).isEqualTo(10);
    assertThat(unsolved.effects())
        .containsExactly(new ForEveryone(new PosterRoundEffect.PosterUnsolved(first.title())));
    assertThat(type.pointsOnceOver(unsolved.state())).isEmpty();
  }

  @Test
  void fiveSecondsAfterTheResolutionTheNextPosterBeginsAtStageZero() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();
    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound resolved = type.handle(round, new TimeUp(Instant.EPOCH.plusSeconds(40))).state();
    assertThat(type.timeLimit(resolved))
        .contains(new TimeLimit(Instant.EPOCH.plusSeconds(40), Instant.EPOCH.plusSeconds(45)));

    PosterRound next = type.handle(resolved, new TimeUp(Instant.EPOCH.plusSeconds(45))).state();

    PosterRoundView view = type.viewFor(next, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.posterNumber()).isEqualTo(2);
    assertThat(view.stage()).isZero();
    assertThat(imageOf(view).tmdbId()).isEqualTo(movieIdsOf(round).get(1));
    assertThat(type.wakeUpAt(next)).contains(Instant.EPOCH.plusSeconds(48));
  }

  @Test
  void afterTheResolutionOfTheLastPosterTheRoundEndsWithoutPointsForAnyTeam() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();
    PosterRound round =
        type.start(
            new PosterRoundSettings(
                1, PIXELS, 30, true, 20, 4, PosterMovies.POPULAR, null, null, PosterSource.TMDB),
            ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound resolved = type.handle(round, new TimeUp(Instant.EPOCH.plusSeconds(40))).state();

    PosterRound over = type.handle(resolved, new TimeUp(Instant.EPOCH.plusSeconds(45))).state();

    assertThat(type.pointsOnceOver(over)).contains(Map.of());
  }

  @Test
  void theStartOfARoundPreloadsTheOriginalsOfItsPosters() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var client = new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl());
    var type =
        new PosterRoundType(
            settings,
            new OwnPosters(time),
            MoviePools.loadedFrom(tmdb, settings, time),
            tokens,
            new PosterImages(client, new OwnPosters(time), Runnable::run));

    type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(tmdb.imageRequests())
        .containsExactlyInAnyOrder(
            "/t/p/w500/poster-1.jpg", "/t/p/w500/poster-2.jpg", "/t/p/w500/poster-3.jpg");
  }

  @Test
  void anEntryOfTheEightiesAndAnEntryOfHorrorPlayMoviesOfTheirOwnChoice() {
    tmdb.offerPopular(FakeTmdb.movies(1, 10));
    tmdb.offerDecade(1980, FakeTmdb.movies(101, 10));
    tmdb.offerGenre(27, FakeTmdb.movies(201, 10));
    var type = loadedType();

    PosterRound eighties =
        type.start(
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 4, DECADE, 1980, null, PosterSource.TMDB),
            ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound horror =
        type.start(
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 4, GENRE, null, PosterGenre.HORROR, PosterSource.TMDB),
            ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(movieIdsOf(eighties)).hasSize(5).allMatch(id -> id > 100 && id <= 110);
    assertThat(movieIdsOf(horror)).hasSize(5).allMatch(id -> id > 200 && id <= 210);
  }

  @Test
  void isAlwaysOfferedAndLetsChooseTmdbExactlyWhileATmdbKeyIsSet() {
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("");
    var client = new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl());
    var type =
        new PosterRoundType(
            settings,
            new OwnPosters(time),
            MoviePools.loadedFrom(tmdb, settings, time),
            tokens,
            new PosterImages(client, new OwnPosters(time), preload -> {}));
    assertThat(type.offered()).isTrue();
    assertThat(type.settingsChoices()).contains(new PosterRoundChoices(false));

    settings.saveTmdbApiKey("test-key");
    assertThat(type.offered()).isTrue();
    assertThat(type.settingsChoices()).contains(new PosterRoundChoices(true));

    settings.removeTmdbApiKey();
    assertThat(type.offered()).isTrue();
    assertThat(type.settingsChoices()).contains(new PosterRoundChoices(false));
  }

  @Test
  void byDefaultARoundPlaysFiveOfOurOwnPostersWithoutAnyRequestToTmdb() {
    var type = loadedType();
    int requests = tmdb.discoverQueries().size();

    PosterRound round = type.start(type.defaultSettings(), ANNA_IN_RED_AND_BEN_IN_BLUE);

    PosterRoundView view = type.viewFor(round, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.posterCount()).isEqualTo(5);
    assertThat(view.revealMode()).isEqualTo(PosterReveal.TILES);
    assertThat(view.fromTmdb()).isFalse();
    assertThat(imageOf(view).posterPath()).startsWith("own:");
    assertThat(movieIdsOf(round)).doesNotHaveDuplicates();
    assertThat(tmdb.discoverQueries()).hasSize(requests);
    assertThat(tmdb.imageRequests()).isEmpty();
  }

  @Test
  void ourOwnPostersShowOneMoreSquareWithEachStageAndAllOfThemAfterThirtySeconds() {
    var type = loadedType();
    PosterRound round = type.start(type.defaultSettings(), ANNA_IN_RED_AND_BEN_IN_BLUE);

    for (int stage = 1; stage <= 23; stage++) {
      round = type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow())).state();
      while (type.viewFor(round, new Viewer.Spectator()).stage() < stage) {
        round = type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow())).state();
      }
      PosterImage image = imageOf(type.viewFor(round, new Viewer.Spectator()));
      assertThat(image.stage()).isEqualTo(stage);
      assertThat(Reveal.visibleTiles(image.stage(), image.tileSeed())).hasSize(stage + 1);
    }

    assertThat(type.wakeUpAt(round)).isEmpty();
  }

  @Test
  void aPosterFromTmdbSaysSoForTheAttribution() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = loadedType();

    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(type.viewFor(round, new Viewer.Spectator()).fromTmdb()).isTrue();
  }

  @Test
  void aPosterSavedBeforeThereWereFurtherNamesComesBackWithoutThem() {
    var json = JsonMapper.builder().build();

    var poster =
        json.readValue(
            """
            {"tmdbId":1,"title":"Der Pate","originalTitle":"The Godfather",
             "posterPath":"/a.jpg","helpTitles":[],"tileSeed":7}
            """,
            PosterRound.Poster.class);

    assertThat(poster.alsoAccepted()).isEmpty();
    assertThat(poster.isCalled("the godfather")).isTrue();
  }

  private PosterRoundType loadedType() {
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var client = new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl());
    return new PosterRoundType(
        settings,
        new OwnPosters(time),
        MoviePools.loadedFrom(tmdb, settings, time),
        tokens,
        new PosterImages(client, new OwnPosters(time), preload -> {}));
  }

  private PosterImage imageOf(PosterRoundView view) {
    assertThat(view.imageUrl()).startsWith("/poster-images/");
    return tokens.imageOf(view.imageUrl().substring("/poster-images/".length())).orElseThrow();
  }

  private static List<Integer> movieIdsOf(PosterRound round) {
    return ((PosterRound.Playing) round)
        .posters().stream().map(PosterRound.Poster::tmdbId).toList();
  }

  @Test
  void withoutMoviesTheRoundShowsTheNoticeForFiveSecondsAndThenEndsWithoutPoints() {
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);
    var type = loadedType();

    PosterRound unavailable = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(type.timeLimit(unavailable))
        .contains(new TimeLimit(Instant.EPOCH, Instant.EPOCH.plusSeconds(5)));
    assertThat(type.pointsOnceOver(unavailable)).isEmpty();
    assertThat(RoundAction.values()).noneMatch(action -> type.allows(unavailable, ANNA, action));
    PosterRound over = type.handle(unavailable, new TimeUp(Instant.EPOCH.plusSeconds(5))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of());
  }

  @Test
  void aRoundEndedWithoutMoviesKeepsShowingThatNoMoviePostersCouldBeLoaded() {
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);
    var type = loadedType();
    PosterRound unavailable = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    PosterRound over = type.handle(unavailable, new TimeUp(Instant.EPOCH.plusSeconds(5))).state();

    assertThat(type.viewFor(over, new Viewer.Spectator()).phase())
        .isEqualTo(PosterPhase.UNAVAILABLE);
  }

  @Test
  void eachStateOfTheRoundComesBackFromJsonAsItWas() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    var type = loadedType();
    var json = JsonMapper.builder().build();
    PosterRound playing = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound atStageFour =
        type.handle(playing, new WakeUp(Instant.EPOCH.plusSeconds(12))).state();
    PosterRound withHelp =
        type.handle(atStageFour, new WakeUp(Instant.EPOCH.plusSeconds(20))).state();
    PosterRound answeringWithHelp =
        type.handle(
                withHelp,
                new PlayerActed(
                    ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH.plusSeconds(21)))
            .state();
    PosterRound resolved =
        type.handle(atStageFour, new TimeUp(Instant.EPOCH.plusSeconds(40))).state();
    PosterRound unavailable =
        new PosterRound.Unavailable(new TimeLimit(Instant.EPOCH, Instant.EPOCH.plusSeconds(5)));

    for (PosterRound state :
        List.of(
            playing,
            atStageFour,
            withHelp,
            answeringWithHelp,
            resolved,
            unavailable,
            new PosterRound.Over(Map.of(Team.RED, 50), false),
            new PosterRound.Over(Map.of(), true))) {
      assertThat(json.readValue(json.writeValueAsString(state), type.stateType())).isEqualTo(state);
    }
  }
}

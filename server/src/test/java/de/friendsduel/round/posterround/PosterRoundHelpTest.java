package de.friendsduel.round.posterround;

import static de.friendsduel.round.RoundAction.ANSWER;
import static de.friendsduel.round.RoundAction.BUZZ;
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
import de.friendsduel.round.Viewer;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterHelpShown;
import de.friendsduel.round.posterround.own.OwnPosters;
import de.friendsduel.round.posterround.tmdb.MoviePools;
import de.friendsduel.round.posterround.tmdb.PosterImageTokens;
import de.friendsduel.round.posterround.tmdb.PosterImages;
import de.friendsduel.round.posterround.tmdb.TmdbClient;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class PosterRoundHelpTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final RoundStart ANNA_IN_RED_AND_BEN_IN_BLUE =
      new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BEN)), Instant.EPOCH, 7);

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final ArtificialTime time = new ArtificialTime();
  private PosterRoundType type;

  @BeforeEach
  void offerMoviesWithClearlyDifferentTitles() {
    tmdb.offerPopular(FakeTmdb.movies(1, 9));
    SiteSettings settings = TestSiteSettings.withTmdbApiKey("test-key");
    var client = new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl());
    type =
        new PosterRoundType(
            settings,
            new OwnPosters(time),
            MoviePools.loadedFrom(tmdb, settings, time),
            new PosterImageTokens(),
            new PosterImages(client, new OwnPosters(time), preload -> {}));
  }

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void withHelpFromSecondTwentyWithFourTitlesEveryoneSeesFourDifferentTitlesOneOfThemRight() {
    PosterRound round = atSecond(18, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE));
    assertThat(type.viewFor(round, new Viewer.Spectator()).options()).isNull();
    assertThat(type.wakeUpAt(round)).contains(Instant.EPOCH.plusSeconds(20));

    PosterRound helped = type.handle(round, new WakeUp(Instant.EPOCH.plusSeconds(20))).state();

    for (Viewer viewer :
        List.of(
            new Viewer.Spectator(),
            new Viewer.Player(ANNA, Team.RED),
            new Viewer.Player(BEN, Team.BLUE))) {
      List<String> options = type.viewFor(helped, viewer).options();
      assertThat(options).hasSize(4).doesNotHaveDuplicates();
      assertThat(options).filteredOn(posterOf(helped).title()::equals).hasSize(1);
    }
  }

  @Test
  void theTimeSpentAnsweringDoesNotCountTowardsTheSecondTheHelpAppears() {
    PosterRound round = atSecond(18, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE));
    round = type.handle(round, acted(ANNA, BUZZ, 18)).state();
    round = type.handle(round, typed(ANNA, "Titanic", 25)).state();
    assertThat(type.viewFor(round, new Viewer.Spectator()).options()).isNull();
    assertThat(type.wakeUpAt(round)).contains(Instant.EPOCH.plusSeconds(27));

    PosterRound helped = type.handle(round, new WakeUp(Instant.EPOCH.plusSeconds(27))).state();

    assertThat(type.viewFor(helped, new Viewer.Spectator()).options()).hasSize(4);
  }

  @Test
  void withTheHelpSwitchedOffNoTitlesAppearWhileThePosterRevealsItselfToTheEnd() {
    var withoutHelp =
        new PosterRoundSettings(
            5,
            PosterReveal.PIXELS,
            30,
            false,
            20,
            4,
            PosterMovies.POPULAR,
            null,
            null,
            PosterSource.TMDB);
    PosterRound round = type.start(withoutHelp, ANNA_IN_RED_AND_BEN_IN_BLUE);

    while (type.wakeUpAt(round).isPresent()) {
      round = type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow())).state();
      assertThat(type.viewFor(round, new Viewer.Spectator()).options()).isNull();
    }

    assertThat(type.viewFor(round, new Viewer.Spectator()).stage()).isEqualTo(10);
  }

  @Test
  void onceTheHelpIsVisibleThePosterIsWorthFivePointsAndARightTitleGivesTheTeamFive() {
    PosterRound helped =
        atSecond(21, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE));
    assertThat(type.viewFor(helped, new Viewer.Spectator()).pointsNow()).isEqualTo(5);

    PosterRound answering = type.handle(helped, acted(ANNA, BUZZ, 22)).state();
    assertThat(type.viewFor(answering, new Viewer.Spectator()).pointsNow()).isEqualTo(5);
    PosterRound solved =
        type.handle(answering, typed(ANNA, posterOf(answering).title(), 23)).state();

    assertThat(type.viewFor(solved, new Viewer.Spectator()).scores())
        .isEqualTo(Map.of(Team.RED, 5));
  }

  @Test
  void theAppearanceOfTheHelpIsAShowMomentForEveryoneButANewStageIsNot() {
    PosterRound round = atSecond(18, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE));

    RoundStep<PosterRound> helped = type.handle(round, new WakeUp(Instant.EPOCH.plusSeconds(20)));
    RoundStep<PosterRound> nextStage =
        type.handle(helped.state(), new WakeUp(Instant.EPOCH.plusSeconds(21)));

    assertThat(helped.effects()).containsExactly(new ForEveryone(new PosterHelpShown()));
    assertThat(nextStage.effects()).isEmpty();
  }

  @Test
  void withHelpFromSecondZeroEachPosterShowsItsTitlesFromTheStartForFivePoints() {
    var helpRightAway =
        new PosterRoundSettings(
            2,
            PosterReveal.PIXELS,
            30,
            true,
            0,
            3,
            PosterMovies.POPULAR,
            null,
            null,
            PosterSource.TMDB);
    PosterRound first = type.start(helpRightAway, ANNA_IN_RED_AND_BEN_IN_BLUE);
    assertThat(type.viewFor(first, new Viewer.Spectator()).options()).hasSize(3);
    assertThat(type.viewFor(first, new Viewer.Spectator()).pointsNow()).isEqualTo(5);

    PosterRound resolved = type.handle(first, new TimeUp(Instant.EPOCH.plusSeconds(40))).state();
    PosterRound second = type.handle(resolved, new TimeUp(Instant.EPOCH.plusSeconds(45))).state();

    assertThat(type.viewFor(second, new Viewer.Spectator()).options())
        .hasSize(3)
        .contains(posterOf(second).title());
  }

  private static PosterRound.Poster posterOf(PosterRound round) {
    return ((PosterRound.Playing) round).poster();
  }

  private static PlayerActed acted(Nickname player, RoundAction action, int second) {
    return new PlayerActed(player, action, RoundInput.none(), Instant.EPOCH.plusSeconds(second));
  }

  private static PlayerActed typed(Nickname player, String title, int second) {
    return new PlayerActed(
        player, ANSWER, new RoundInput(title, null), Instant.EPOCH.plusSeconds(second));
  }

  private PosterRound atSecond(int second, PosterRound round) {
    PosterRound revealed = round;
    for (int stageMoment = 3; stageMoment <= second; stageMoment += 3) {
      revealed = type.handle(revealed, new WakeUp(Instant.EPOCH.plusSeconds(stageMoment))).state();
    }
    return revealed;
  }
}

package de.friendsduel.round.posterround;

import static de.friendsduel.round.RoundAction.ANSWER;
import static de.friendsduel.round.RoundAction.BUZZ;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterBuzzed;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterSolved;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterTitleWrong;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterUnsolved;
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
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import tools.jackson.databind.json.JsonMapper;

class PosterRoundAnswerTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final RoundStart ANNA_IN_RED_AND_BEN_IN_BLUE =
      new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BEN)), Instant.EPOCH, 7);

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final ArtificialTime time = new ArtificialTime();
  private PosterRoundType type;

  @BeforeEach
  void offerMovies() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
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
  void
      theFirstToBuzzIsTheOnlyOneWhoMayTypeATitleEveryoneSeesThatAndTheTimeForItAndThePosterStands() {
    PosterRound atStageFour =
        atSecond(12, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE));

    RoundStep<PosterRound> buzzed = type.handle(atStageFour, acted(ANNA, BUZZ, 12));

    PosterRound answering = buzzed.state();
    assertThat(type.allows(answering, ANNA, ANSWER)).isTrue();
    assertThat(type.allows(answering, BEN, BUZZ)).isFalse();
    assertThat(type.allows(answering, BEN, ANSWER)).isFalse();
    assertThat(type.allows(answering, ANNA, BUZZ)).isFalse();
    assertThat(buzzed.effects()).containsExactly(new ForEveryone(new PosterBuzzed("Anna")));
    PosterRoundView view = type.viewFor(answering, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.ANSWERING);
    assertThat(view.answering()).isEqualTo("Anna");
    assertThat(view.stage()).isEqualTo(4);
    assertThat(view.pointsNow()).isEqualTo(34);
    assertThat(type.timeLimit(answering))
        .contains(new TimeLimit(Instant.EPOCH.plusSeconds(12), Instant.EPOCH.plusSeconds(32)));
    assertThat(type.wakeUpAt(answering)).isEmpty();
  }

  @Test
  void everyoneSeesTheTeamOfTheAnswererSoTheScreenCanShowItInItsColour() {
    PosterRound atStageFour =
        atSecond(12, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE));
    assertThat(type.viewFor(atStageFour, new Viewer.Spectator()).answeringTeam()).isNull();

    PosterRound benAnswers = type.handle(atStageFour, acted(BEN, BUZZ, 12)).state();

    assertThat(type.viewFor(benAnswers, new Viewer.Spectator()).answeringTeam())
        .isEqualTo(Team.BLUE);
  }

  @Test
  void aTitleOfMoreThanOneHundredCharactersIsTurnedDownSoTheAnswererMayGoOnAnswering() {
    PosterRound answering = answeringAnna();

    assertThatThrownBy(
            () -> type.checkInput(answering, ANNA, ANSWER, new RoundInput("x".repeat(101), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Antwort ist zu lang.");
    type.checkInput(answering, ANNA, ANSWER, new RoundInput("x".repeat(100), null));
    assertThat(type.allows(answering, ANNA, ANSWER)).isTrue();
  }

  @Test
  void aRightTitleShowsEveryoneTheSharpPosterItsTitleAndWhoWasRightAndGivesTheTeamItsPoints() {
    PosterRound answering = answeringAnna();
    PosterRound.Poster poster = posterOf(answering);

    RoundStep<PosterRound> solved = type.handle(answering, typed(ANNA, poster.title(), 20));

    PosterRoundView view = type.viewFor(solved.state(), new Viewer.Player(BEN, Team.BLUE));
    assertThat(view.phase()).isEqualTo(PosterPhase.RESOLVED);
    assertThat(view.stage()).isEqualTo(10);
    assertThat(view.solution())
        .isEqualTo(
            new PosterSolution(poster.title(), poster.originalTitle(), "Anna", Team.RED, 34));
    assertThat(view.scores()).isEqualTo(Map.of(Team.RED, 34));
    assertThat(solved.effects())
        .containsExactly(new ForEveryone(new PosterSolved("Anna", Team.RED, 34, poster.title())));
    assertThat(type.timeLimit(solved.state()))
        .contains(new TimeLimit(Instant.EPOCH.plusSeconds(20), Instant.EPOCH.plusSeconds(25)));
    PosterRound next =
        type.handle(solved.state(), new TimeUp(Instant.EPOCH.plusSeconds(25))).state();
    assertThat(type.viewFor(next, new Viewer.Spectator()).posterNumber()).isEqualTo(2);
    assertThat(type.viewFor(next, new Viewer.Spectator()).scores()).isEqualTo(Map.of(Team.RED, 34));
  }

  @ParameterizedTest(name = "buzzed at second {0} gives {1} points")
  @CsvSource({"0, 50", "12, 34", "30, 10", "35, 10"})
  void withoutHelpARightTitleGivesFiftyPointsAtStageZeroFourLessEachStageAndTenInOvertime(
      int buzzedAt, int points) {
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
    PosterRound revealed = atSecond(buzzedAt, type.start(withoutHelp, ANNA_IN_RED_AND_BEN_IN_BLUE));
    PosterRound answering = type.handle(revealed, acted(BEN, BUZZ, buzzedAt)).state();
    assertThat(type.viewFor(answering, new Viewer.Spectator()).pointsNow()).isEqualTo(points);

    PosterRound solved =
        type.handle(answering, typed(BEN, posterOf(answering).title(), buzzedAt + 5)).state();

    assertThat(type.viewFor(solved, new Viewer.Spectator()).scores())
        .isEqualTo(Map.of(Team.BLUE, points));
  }

  @Test
  void afterTheResolutionOfTheLastPosterEachTeamGetsTheSumOfItsPointsFromAllPosters() {
    var twoPosters =
        new PosterRoundSettings(
            2,
            PosterReveal.PIXELS,
            30,
            false,
            20,
            4,
            PosterMovies.POPULAR,
            null,
            null,
            PosterSource.TMDB);
    PosterRound first = type.start(twoPosters, ANNA_IN_RED_AND_BEN_IN_BLUE);
    first = type.handle(first, acted(ANNA, BUZZ, 0)).state();
    first = type.handle(first, typed(ANNA, posterOf(first).title(), 1)).state();
    PosterRound second = type.handle(first, new TimeUp(Instant.EPOCH.plusSeconds(6))).state();
    for (int stageMoment = 9; stageMoment <= 18; stageMoment += 3) {
      second = type.handle(second, new WakeUp(Instant.EPOCH.plusSeconds(stageMoment))).state();
    }
    second = type.handle(second, acted(BEN, BUZZ, 18)).state();
    second = type.handle(second, typed(BEN, posterOf(second).title(), 19)).state();
    assertThat(type.pointsOnceOver(second)).isEmpty();

    PosterRound over = type.handle(second, new TimeUp(Instant.EPOCH.plusSeconds(24))).state();

    assertThat(type.pointsOnceOver(over)).contains(Map.of(Team.RED, 50, Team.BLUE, 34));
  }

  @Test
  void aWrongTitleLocksOutTheAnswererForEveryoneToSeeAndThePosterRevealsOnWithTheTimeLeft() {
    PosterRound answering = answeringAnna();

    RoundStep<PosterRound> wrong = type.handle(answering, typed(ANNA, "Titanic", 20));

    PosterRound revealing = wrong.state();
    PosterRoundView view = type.viewFor(revealing, new Viewer.Player(BEN, Team.BLUE));
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.stage()).isEqualTo(4);
    assertThat(view.answering()).isNull();
    assertThat(view.lockedOut()).containsExactly("Anna");
    assertThat(view.wrongTitles()).containsExactly(new PosterGuess("Anna", "Titanic"));
    assertThat(wrong.effects())
        .containsExactly(new ForEveryone(new PosterTitleWrong("Anna", "Titanic")));
    assertThat(type.allows(revealing, ANNA, BUZZ)).isFalse();
    assertThat(type.allows(revealing, BEN, BUZZ)).isTrue();
    assertThat(type.wakeUpAt(revealing)).contains(Instant.EPOCH.plusSeconds(23));
    assertThat(type.timeLimit(revealing))
        .contains(new TimeLimit(Instant.EPOCH.plusSeconds(8), Instant.EPOCH.plusSeconds(48)));
  }

  @Test
  void whenTwentySecondsPassWithoutATitleTheAnswererIsLockedOutAndThePosterRevealsOn() {
    PosterRound answering = answeringAnna();

    RoundStep<PosterRound> timedOut =
        type.handle(answering, new TimeUp(Instant.EPOCH.plusSeconds(32)));

    PosterRoundView view = type.viewFor(timedOut.state(), new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.lockedOut()).containsExactly("Anna");
    assertThat(view.wrongTitles()).isEmpty();
    assertThat(timedOut.effects()).isEmpty();
    assertThat(type.allows(timedOut.state(), ANNA, BUZZ)).isFalse();
    assertThat(type.wakeUpAt(timedOut.state())).contains(Instant.EPOCH.plusSeconds(35));
  }

  @Test
  void aPlayerLockedOutOfOnePosterMayBuzzAgainOnceTheNextPosterBegins() {
    PosterRound lockedOut = type.handle(answeringAnna(), typed(ANNA, "Titanic", 20)).state();
    PosterRound resolved =
        type.handle(lockedOut, new TimeUp(Instant.EPOCH.plusSeconds(48))).state();

    PosterRound next = type.handle(resolved, new TimeUp(Instant.EPOCH.plusSeconds(53))).state();

    assertThat(type.allows(next, ANNA, BUZZ)).isTrue();
    assertThat(type.viewFor(next, new Viewer.Spectator()).lockedOut()).isEmpty();
    assertThat(type.viewFor(next, new Viewer.Spectator()).wrongTitles()).isEmpty();
  }

  @Test
  void whenEveryPlayerOfTheRoundIsLockedOutThePosterIsResolvedWithoutPointsAndTheNextBegins() {
    PosterRound annaLockedOut = type.handle(answeringAnna(), typed(ANNA, "Titanic", 20)).state();
    PosterRound benAnswering = type.handle(annaLockedOut, acted(BEN, BUZZ, 21)).state();
    PosterRound.Poster poster = posterOf(benAnswering);

    RoundStep<PosterRound> allLockedOut = type.handle(benAnswering, typed(BEN, "Alien", 22));

    PosterRoundView view = type.viewFor(allLockedOut.state(), new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.RESOLVED);
    assertThat(view.stage()).isEqualTo(10);
    assertThat(view.solution())
        .isEqualTo(new PosterSolution(poster.title(), poster.originalTitle(), null, null, 0));
    assertThat(view.scores()).isEmpty();
    assertThat(allLockedOut.effects())
        .containsExactly(
            new ForEveryone(new PosterTitleWrong("Ben", "Alien")),
            new ForEveryone(new PosterUnsolved(poster.title())));
    PosterRound next =
        type.handle(allLockedOut.state(), new TimeUp(Instant.EPOCH.plusSeconds(27))).state();
    assertThat(type.viewFor(next, new Viewer.Spectator()).posterNumber()).isEqualTo(2);
  }

  @Test
  void removingTheAnswererCountsAsTheTimeToAnswerRunningOutAndThePosterRevealsOn() {
    PosterRound annaLeft =
        type.handle(answeringAnna(), new PlayerLeft(ANNA, Instant.EPOCH.plusSeconds(14))).state();
    assertThat(type.allows(annaLeft, ANNA, ANSWER)).isTrue();

    PosterRound revealing =
        type.handle(annaLeft, new TimeUp(Instant.EPOCH.plusSeconds(14))).state();

    PosterRoundView view = type.viewFor(revealing, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.lockedOut()).containsExactly("Anna");
    assertThat(type.allows(revealing, BEN, BUZZ)).isTrue();
    assertThat(type.wakeUpAt(revealing)).contains(Instant.EPOCH.plusSeconds(17));
  }

  @Test
  void aRemovedPlayerNoLongerCountsWhenEveryRemainingPlayerIsLockedOut() {
    PosterRound annaLockedOut = type.handle(answeringAnna(), typed(ANNA, "Titanic", 20)).state();

    RoundStep<PosterRound> benLeft =
        type.handle(annaLockedOut, new PlayerLeft(BEN, Instant.EPOCH.plusSeconds(21)));

    assertThat(type.viewFor(benLeft.state(), new Viewer.Spectator()).phase())
        .isEqualTo(PosterPhase.RESOLVED);
    assertThat(benLeft.effects())
        .containsExactly(new ForEveryone(new PosterUnsolved(posterOf(annaLockedOut).title())));
  }

  @Test
  void aPlayerRemovedDuringAnEarlierPosterDoesNotCountOnTheNextOne() {
    PosterRound benLeft =
        type.handle(answeringAnna(), new PlayerLeft(BEN, Instant.EPOCH.plusSeconds(13))).state();
    PosterRound resolved = type.handle(benLeft, typed(ANNA, posterOf(benLeft).title(), 14)).state();
    PosterRound next = type.handle(resolved, new TimeUp(Instant.EPOCH.plusSeconds(19))).state();
    PosterRound annaAnswering = type.handle(next, acted(ANNA, BUZZ, 20)).state();

    PosterRound allLockedOut = type.handle(annaAnswering, typed(ANNA, "Titanic", 21)).state();

    assertThat(type.viewFor(allLockedOut, new Viewer.Spectator()).phase())
        .isEqualTo(PosterPhase.RESOLVED);
  }

  @Test
  void aNewcomerWhoIsNotInTheTeamsOfTheRoundMayNotBuzz() {
    PosterRound round = type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(type.allows(round, new Nickname("Zoe"), BUZZ)).isFalse();
  }

  @Test
  void answeringLockedOutPlayersWrongTitlesSolutionsAndScoresComeBackFromJsonAsTheyWere() {
    var json = JsonMapper.builder().build();
    PosterRound answering = answeringAnna();
    PosterRound lockedOut = type.handle(answering, typed(ANNA, "Titanic", 20)).state();
    PosterRound benAnswering = type.handle(lockedOut, acted(BEN, BUZZ, 21)).state();
    PosterRound solved =
        type.handle(benAnswering, typed(BEN, posterOf(benAnswering).title(), 22)).state();
    PosterRound benLeft =
        type.handle(solved, new PlayerLeft(BEN, Instant.EPOCH.plusSeconds(23))).state();

    for (PosterRound state : List.of(answering, lockedOut, solved, benLeft)) {
      assertThat(json.readValue(json.writeValueAsString(state), type.stateType())).isEqualTo(state);
    }
  }

  @Test
  void anEndedRoundShowsThatItIsOverWithThePointsOfEachTeam() {
    PosterRoundView view =
        type.viewFor(new PosterRound.Over(Map.of(Team.RED, 50), false), new Viewer.Spectator());

    assertThat(view.phase()).isEqualTo(PosterPhase.OVER);
    assertThat(view.imageUrl()).isNull();
    assertThat(view.scores()).isEqualTo(Map.of(Team.RED, 50));
  }

  private static PosterRound.Poster posterOf(PosterRound round) {
    return ((PosterRound.Playing) round).poster();
  }

  private static PlayerActed typed(Nickname player, String title, int second) {
    return new PlayerActed(
        player, ANSWER, new RoundInput(title, null), Instant.EPOCH.plusSeconds(second));
  }

  private PosterRound answeringAnna() {
    return type.handle(
            atSecond(12, type.start(TmdbSettings.POPULAR, ANNA_IN_RED_AND_BEN_IN_BLUE)),
            acted(ANNA, BUZZ, 12))
        .state();
  }

  private PosterRound atSecond(int second, PosterRound round) {
    PosterRound revealed = round;
    for (int stageMoment = 3; stageMoment <= second; stageMoment += 3) {
      revealed = type.handle(revealed, new WakeUp(Instant.EPOCH.plusSeconds(stageMoment))).state();
    }
    return revealed;
  }

  private static PlayerActed acted(Nickname player, RoundAction action, int second) {
    return new PlayerActed(player, action, RoundInput.none(), Instant.EPOCH.plusSeconds(second));
  }
}

package de.friendsduel.round.posterround;

import static de.friendsduel.round.posterround.PosterMovies.DECADE;
import static de.friendsduel.round.posterround.PosterMovies.GENRE;
import static de.friendsduel.round.posterround.PosterReveal.PIXELS;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.posterround.tmdb.MoviePools;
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

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void withOnlyThreeMatchingMoviesARoundOfFivePostersPlaysThoseThree() {
    tmdb.offerPopular(FakeTmdb.movies(1, 3));
    var type = new PosterRoundType(MoviePools.loadedFrom(tmdb, time));

    PosterRound round = type.start(type.defaultSettings(), ANNA_IN_RED_AND_BEN_IN_BLUE);

    PosterRoundView view = type.viewFor(round, new Viewer.Spectator());
    assertThat(view.phase()).isEqualTo(PosterPhase.REVEALING);
    assertThat(view.posterCount()).isEqualTo(3);
  }

  @Test
  void anEntryOfTheEightiesAndAnEntryOfHorrorPlayMoviesOfTheirOwnChoice() {
    tmdb.offerPopular(FakeTmdb.movies(1, 10));
    tmdb.offerDecade(1980, FakeTmdb.movies(101, 10));
    tmdb.offerGenre(27, FakeTmdb.movies(201, 10));
    var type = new PosterRoundType(MoviePools.loadedFrom(tmdb, time));

    PosterRound eighties =
        type.start(
            new PosterRoundSettings(5, PIXELS, 30, true, 20, 4, DECADE, 1980, null),
            ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound horror =
        type.start(
            new PosterRoundSettings(5, PIXELS, 30, true, 20, 4, GENRE, null, PosterGenre.HORROR),
            ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(movieIdsOf(eighties)).hasSize(5).allMatch(id -> id > 100 && id <= 110);
    assertThat(movieIdsOf(horror)).hasSize(5).allMatch(id -> id > 200 && id <= 210);
  }

  private static List<Integer> movieIdsOf(PosterRound round) {
    return ((PosterRound.Playing) round)
        .posters().stream().map(PosterRound.Poster::tmdbId).toList();
  }

  @Test
  void withoutMoviesTheRoundShowsTheNoticeForFiveSecondsAndThenEndsWithoutPoints() {
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);
    var type = new PosterRoundType(MoviePools.loadedFrom(tmdb, time));

    PosterRound unavailable = type.start(type.defaultSettings(), ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(type.timeLimit(unavailable))
        .contains(new TimeLimit(Instant.EPOCH, Instant.EPOCH.plusSeconds(5)));
    assertThat(type.pointsOnceOver(unavailable)).isEmpty();
    assertThat(RoundAction.values()).noneMatch(action -> type.allows(unavailable, ANNA, action));
    PosterRound over = type.handle(unavailable, new TimeUp(Instant.EPOCH.plusSeconds(5))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of());
  }

  @Test
  void eachStateOfTheRoundComesBackFromJsonAsItWas() {
    tmdb.offerPopular(FakeTmdb.movies(1, 5));
    var type = new PosterRoundType(MoviePools.loadedFrom(tmdb, time));
    var json = JsonMapper.builder().build();
    PosterRound playing = type.start(type.defaultSettings(), ANNA_IN_RED_AND_BEN_IN_BLUE);
    PosterRound unavailable =
        new PosterRound.Unavailable(new TimeLimit(Instant.EPOCH, Instant.EPOCH.plusSeconds(5)));

    for (PosterRound state : List.of(playing, unavailable, new PosterRound.Over())) {
      assertThat(json.readValue(json.writeValueAsString(state), type.stateType())).isEqualTo(state);
    }
  }
}

package de.friendsduel.round.blindstopwatch;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.blindstopwatch.HeatResult.Ranked;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class StopwatchScoringTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  static final Map<Nickname, Team> PLAYERS = new LinkedHashMap<>();

  static {
    PLAYERS.put(ANNA, Team.RED);
    PLAYERS.put(BEN, Team.RED);
    PLAYERS.put(CARLA, Team.BLUE);
    PLAYERS.put(DIRK, Team.BLUE);
  }

  private static HeatResult score(int annaMillis, int benMillis, int carlaMillis, int dirkMillis) {
    return StopwatchScoring.score(
        PLAYERS,
        List.of(
            new Stop(ANNA, annaMillis),
            new Stop(BEN, benMillis),
            new Stop(CARLA, carlaMillis),
            new Stop(DIRK, dirkMillis)),
        10,
        15);
  }

  @Test
  void theClosestWinsAndTheRankingShowsTimeAndSignedDeviation() {
    HeatResult result = score(10_120, 10_310, 11_050, 9_940);

    assertThat(result.ranking())
        .extracting(r -> r.player().value(), Ranked::hundredths, Ranked::deviation, Ranked::best)
        .containsExactly(
            tuple("Dirk", 994, -6, true),
            tuple("Anna", 1012, 12, false),
            tuple("Ben", 1031, 31, false),
            tuple("Carla", 1105, 105, false));
    assertThat(result.winners()).containsExactly(Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.BLUE, 15));
  }

  @Test
  void tooEarlyCountsLikeTooLate() {
    HeatResult result = score(9_800, 12_000, 10_200, 7_000);

    assertThat(result.winners()).containsExactly(Team.RED, Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 15, Team.BLUE, 15));
  }

  @Test
  void aTieInOneTeamGivesThePointsOnce() {
    HeatResult result = score(10_050, 9_950, 11_000, 8_000);

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 15));
  }

  @Test
  void onlyHundredthsCount() {
    HeatResult result = score(10_004, 12_000, 9_996, 13_000);

    assertThat(result.ranking().subList(0, 2))
        .extracting(Ranked::hundredths, Ranked::deviation)
        .containsOnly(tuple(1000, 0));
    assertThat(result.winners()).containsExactly(Team.RED, Team.BLUE);
    assertThat(StopwatchScoring.hundredthsOf(10_005)).isEqualTo(1001);
    assertThat(StopwatchScoring.hundredthsOf(10_004)).isEqualTo(1000);
  }

  @Test
  void nobodyStoppingGivesNoPointsAndEveryoneNoStop() {
    HeatResult result = StopwatchScoring.score(PLAYERS, List.of(), 10, 15);

    assertThat(result.ranking()).extracting(Ranked::hundredths).containsOnlyNulls();
    assertThat(result.winners()).isEmpty();
    assertThat(result.points()).isEmpty();
  }

  @Test
  void aStopLaterThanFiveSecondsOverTheTargetIsNoStopAndRanksLast() {
    HeatResult result =
        StopwatchScoring.score(
            PLAYERS, List.of(new Stop(ANNA, 15_001), new Stop(CARLA, 14_000)), 10, 15);

    assertThat(result.ranking())
        .extracting(r -> r.player().value(), Ranked::hundredths)
        .containsExactly(
            tuple("Carla", 1400), tuple("Anna", null), tuple("Ben", null), tuple("Dirk", null));
    assertThat(result.winners()).containsExactly(Team.BLUE);
  }
}

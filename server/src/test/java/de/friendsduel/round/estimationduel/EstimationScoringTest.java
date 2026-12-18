package de.friendsduel.round.estimationduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.estimationduel.QuestionResult.ScoredEstimate;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class EstimationScoringTest {

  private static final long BRIDGES_IN_HAMBURG = 2500;
  private static final Map<Nickname, Team> TEAMS =
      Map.of(
          new Nickname("Anna"), Team.RED,
          new Nickname("Ben"), Team.RED,
          new Nickname("Carla"), Team.BLUE,
          new Nickname("Dirk"), Team.BLUE);

  @Test
  void dirkWith300OffIsClosestAndWinsBlue10Points() {
    QuestionResult result =
        scored(
            estimate("Anna", 800),
            estimate("Ben", 3000),
            estimate("Carla", 1500),
            estimate("Dirk", 2200));

    assertThat(result.estimates())
        .extracting(e -> e.player().value(), ScoredEstimate::distance, ScoredEstimate::closest)
        .containsExactly(
            tuple("Dirk", 300L, true),
            tuple("Ben", 500L, false),
            tuple("Carla", 1000L, false),
            tuple("Anna", 1700L, false));
    assertThat(result.winners()).containsExactly(Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  @Test
  void theDistanceInPercentIsRoundedToWholePercent() {
    QuestionResult result =
        scored(estimate("Anna", 800), estimate("Dirk", 2200), estimate("Ben", 2513));

    assertThat(result.estimates())
        .extracting(e -> e.player().value(), ScoredEstimate::percent)
        .containsExactlyInAnyOrder(tuple("Anna", 68L), tuple("Dirk", 12L), tuple("Ben", 1L));
  }

  @Test
  void aboveCountsLikeBelowSoBothTeamsGet10Points() {
    QuestionResult result = scored(estimate("Ben", 2700), estimate("Carla", 2300));

    assertThat(result.estimates()).allMatch(ScoredEstimate::closest);
    assertThat(result.winners()).containsExactly(Team.RED, Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  @Test
  void aTieInTheSameTeamGivesThatTeam10PointsNot20() {
    QuestionResult result =
        scored(
            estimate("Anna", 2400),
            estimate("Ben", 2600),
            estimate("Carla", 1000),
            estimate("Dirk", 5000));

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void aBullseyeGivesTheTeamThePointsAndTheBonus() {
    QuestionResult result = scored(estimate("Anna", 2400), estimate("Carla", 2500));

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 15));
    assertThat(result.estimates().getFirst().bullseye()).isTrue();
    assertThat(result.estimates().getFirst().percent()).isZero();
  }

  @Test
  void twoBullseyesInOneTeamGiveTheBonusOnce() {
    QuestionResult result = scored(estimate("Carla", 2500), estimate("Dirk", 2500));

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 15));
  }

  @Test
  void aBullseyeWithoutBonusStillShowsAsBullseye() {
    QuestionResult result =
        EstimationScoring.scored(
            BRIDGES_IN_HAMBURG, List.of(estimate("Carla", 2500)), TEAMS, 10, 0);

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
    assertThat(result.estimates().getFirst().bullseye()).isTrue();
  }

  @Test
  void withoutEstimatesNoTeamGetsPoints() {
    QuestionResult result = scored();

    assertThat(result.estimates()).isEmpty();
    assertThat(result.winners()).isEmpty();
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void whenTheRightNumberIs0TheDistanceHasNoPercent() {
    QuestionResult result = EstimationScoring.scored(0, List.of(estimate("Ben", 3)), TEAMS, 10, 5);

    assertThat(result.estimates().getFirst().distance()).isEqualTo(3);
    assertThat(result.estimates().getFirst().percent()).isNull();
  }

  @Test
  void hugeEstimatesStillGetTheirPercent() {
    QuestionResult result =
        EstimationScoring.scored(1, List.of(estimate("Ben", 999_999_999_999L)), TEAMS, 10, 5);

    assertThat(result.estimates().getFirst().percent()).isEqualTo(99_999_999_999_800L);
  }

  private static QuestionResult scored(PlayerEstimate... estimates) {
    return EstimationScoring.scored(BRIDGES_IN_HAMBURG, Arrays.asList(estimates), TEAMS, 10, 5);
  }

  private static PlayerEstimate estimate(String player, long value) {
    return new PlayerEstimate(new Nickname(player), value, Instant.EPOCH);
  }
}

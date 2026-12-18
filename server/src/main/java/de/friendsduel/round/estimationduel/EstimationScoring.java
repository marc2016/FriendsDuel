package de.friendsduel.round.estimationduel;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.estimationduel.QuestionResult.ScoredEstimate;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Arrays;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/** Scores a question: the closest estimate wins its team the points, a bullseye the bonus. */
final class EstimationScoring {

  private EstimationScoring() {}

  static QuestionResult scored(
      long answer,
      List<PlayerEstimate> estimates,
      Map<Nickname, Team> teams,
      int points,
      int bullseyeBonus) {
    long closestDistance =
        estimates.stream().mapToLong(estimate -> distance(answer, estimate)).min().orElse(-1);
    List<ScoredEstimate> scored =
        estimates.stream()
            .map(estimate -> {
              long distance = distance(answer, estimate);
              return new ScoredEstimate(
                  estimate.player(),
                  teams.get(estimate.player()),
                  estimate.value(),
                  distance,
                  percent(answer, distance),
                  distance == closestDistance,
                  distance == 0);
            })
            .sorted(
                Comparator.comparingLong(ScoredEstimate::distance)
                    .thenComparing(ScoredEstimate::value))
            .toList();
    List<Team> winners =
        Arrays.stream(Team.values())
            .filter(team ->
                scored.stream().anyMatch(estimate -> estimate.closest() && estimate.team() == team))
            .toList();
    Map<Team, Integer> scoredPoints = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      int teamPoints = winners.contains(team) ? points : 0;
      boolean bullseye =
          scored.stream().anyMatch(estimate -> estimate.bullseye() && estimate.team() == team);
      scoredPoints.put(team, teamPoints + (bullseye ? bullseyeBonus : 0));
    }
    return new QuestionResult(scored, winners, Map.copyOf(scoredPoints));
  }

  private static long distance(long answer, PlayerEstimate estimate) {
    return Math.abs(estimate.value() - answer);
  }

  private static @Nullable Long percent(long answer, long distance) {
    if (answer == 0) {
      return null;
    }
    return BigDecimal.valueOf(distance)
        .multiply(BigDecimal.valueOf(100))
        .divide(BigDecimal.valueOf(answer), 0, RoundingMode.HALF_UP)
        .longValueExact();
  }
}

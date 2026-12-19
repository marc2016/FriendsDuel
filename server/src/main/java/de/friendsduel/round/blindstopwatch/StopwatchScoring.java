package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.blindstopwatch.HeatResult.Ranked;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.stream.Stream;

/**
 * Scores a heat: times count in hundredths of a second, the smallest distance to the target is the
 * best, and the team of the best gets the points, both teams when both have it, each team once.
 * Players without a stop or later than the target plus {@link #MOST_SECONDS_OVER} get nothing.
 */
final class StopwatchScoring {

  /** A stop later than the target by more than this counts as no stop. */
  static final int MOST_SECONDS_OVER = 5;

  private StopwatchScoring() {}

  /**
   * @param players everyone who takes part, with their team, in the order of the teams
   * @param target the target of the heat in seconds
   */
  static HeatResult score(Map<Nickname, Team> players, List<Stop> stops, int target, int points) {
    List<Ranked> unsorted =
        players.entrySet().stream()
            .map(player -> rankedOf(player.getKey(), player.getValue(), stops, target))
            .toList();
    OptionalInt closest =
        unsorted.stream()
            .filter(ranked -> ranked.deviation() != null)
            .mapToInt(ranked -> Math.abs(ranked.deviation()))
            .min();
    List<Ranked> ranking =
        unsorted.stream().map(ranked -> bestIf(ranked, closest)).sorted(BY_DISTANCE).toList();
    List<Team> winners =
        Stream.of(Team.values())
            .filter(team -> ranking.stream().anyMatch(r -> r.best() && r.team() == team))
            .toList();
    Map<Team, Integer> awarded = new EnumMap<>(Team.class);
    winners.forEach(team -> awarded.put(team, points));
    return new HeatResult(target, ranking, winners, Map.copyOf(awarded));
  }

  /** Whole hundredths, from 5 thousandths up rounded up. */
  static int hundredthsOf(int millis) {
    return (millis + 5) / 10;
  }

  private static final Comparator<Ranked> BY_DISTANCE =
      Comparator.comparing((Ranked ranked) -> ranked.deviation() == null)
          .thenComparingInt(
              ranked -> ranked.deviation() == null ? 0 : Math.abs(ranked.deviation()));

  private static Ranked rankedOf(Nickname player, Team team, List<Stop> stops, int target) {
    Optional<Stop> stop = stops.stream().filter(s -> s.player().equals(player)).findFirst();
    if (stop.isEmpty() || stop.get().durationMillis() > (target + MOST_SECONDS_OVER) * 1000) {
      return new Ranked(player, team, null, null, false);
    }
    int hundredths = hundredthsOf(stop.get().durationMillis());
    return new Ranked(player, team, hundredths, hundredths - target * 100, false);
  }

  private static Ranked bestIf(Ranked ranked, OptionalInt closest) {
    boolean best =
        ranked.deviation() != null
            && closest.isPresent()
            && Math.abs(ranked.deviation()) == closest.getAsInt();
    return new Ranked(
        ranked.player(), ranked.team(), ranked.hundredths(), ranked.deviation(), best);
  }
}

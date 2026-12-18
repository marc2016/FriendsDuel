package de.friendsduel.round.reactionround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.reactionround.HeatResult.Ranked;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.stream.Stream;

/**
 * Scores a heat: the team of the fastest valid reaction gets the points, both teams on a tie to the
 * millisecond, each team at most once. False starts and players without a time get nothing.
 */
final class ReactionScoring {

  private ReactionScoring() {}

  /**
   * @param players everyone who takes part in the heat, with their team, in the order of the teams
   * @param presses the reported presses; players without one have no time
   */
  static HeatResult score(Map<Nickname, Team> players, List<Press> presses, int points) {
    List<Ranked> unsorted =
        players.entrySet().stream()
            .map(player -> rankedOf(player.getKey(), player.getValue(), presses))
            .toList();
    OptionalInt fastest =
        unsorted.stream()
            .filter(ranked -> ranked.outcome() == ReactionOutcome.TIME)
            .mapToInt(Ranked::millis)
            .min();
    List<Ranked> ranking =
        unsorted.stream().map(ranked -> asWinnerIf(ranked, fastest)).sorted(BY_RANK).toList();
    List<Team> winners =
        Stream.of(Team.values())
            .filter(team -> ranking.stream().anyMatch(r -> r.winner() && r.team() == team))
            .toList();
    Map<Team, Integer> awarded = new EnumMap<>(Team.class);
    winners.forEach(team -> awarded.put(team, points));
    return new HeatResult(ranking, winners, Map.copyOf(awarded));
  }

  private static final Comparator<Ranked> BY_RANK =
      Comparator.comparing(Ranked::outcome)
          .thenComparing(ranked -> ranked.millis() == null ? 0 : ranked.millis());

  private static Ranked rankedOf(Nickname player, Team team, List<Press> presses) {
    Optional<Press> press = presses.stream().filter(p -> p.player().equals(player)).findFirst();
    if (press.isEmpty()) {
      return new Ranked(player, team, ReactionOutcome.NO_TIME, null, false);
    }
    int millis = press.get().durationMillis();
    ReactionOutcome outcome = ReactionOutcome.of(millis);
    return new Ranked(
        player, team, outcome, outcome == ReactionOutcome.TIME ? millis : null, false);
  }

  private static Ranked asWinnerIf(Ranked ranked, OptionalInt fastest) {
    boolean winner =
        ranked.outcome() == ReactionOutcome.TIME
            && fastest.isPresent()
            && ranked.millis() == fastest.getAsInt();
    return new Ranked(ranked.player(), ranked.team(), ranked.outcome(), ranked.millis(), winner);
  }
}

package de.friendsduel.round.reactionround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

/**
 * A reaction round. The presses of the running heat stay on the server until it is scored; the
 * views show other players' presses only in the ranking.
 *
 * @param heat the running heat, counted from 0
 * @param presses the presses of the running heat
 * @param removed players the room admin removed during the round
 * @param roundPoints the points of all heats scored so far
 */
record ReactionRound(
    ReactionRoundSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    int heat,
    ReactionPhase phase,
    List<Press> presses,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  ReactionRound in(ReactionPhase next) {
    return new ReactionRound(settings, teams, seed, heat, next, presses, removed, roundPoints);
  }

  ReactionRound with(Press press) {
    return new ReactionRound(
        settings,
        teams,
        seed,
        heat,
        phase,
        Stream.concat(presses.stream(), Stream.of(press)).toList(),
        removed,
        roundPoints);
  }

  ReactionRound without(Nickname player) {
    return new ReactionRound(
        settings,
        teams,
        seed,
        heat,
        phase,
        presses.stream().filter(press -> !press.player().equals(player)).toList(),
        Stream.concat(removed.stream(), Stream.of(player))
            .collect(java.util.stream.Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  ReactionRound scored(ReactionPhase.Showing showing) {
    Map<Team, Integer> sum = new EnumMap<>(Team.class);
    sum.putAll(roundPoints);
    showing.result().points().forEach((team, points) -> sum.merge(team, points, Integer::sum));
    return new ReactionRound(
        settings, teams, seed, heat, showing, presses, removed, Map.copyOf(sum));
  }

  ReactionRound nextHeat(ReactionPhase waiting) {
    return new ReactionRound(
        settings, teams, seed, heat + 1, waiting, List.of(), removed, roundPoints);
  }

  boolean isLastHeat() {
    return heat == settings.heats() - 1;
  }

  /** Everyone who takes part and was not removed, with the team, in the order of the teams. */
  Map<Nickname, Team> players() {
    Map<Nickname, Team> players = new LinkedHashMap<>();
    for (Team team : Team.values()) {
      teams.getOrDefault(team, List.of()).stream()
          .filter(player -> !removed.contains(player))
          .forEach(player -> players.put(player, team));
    }
    return players;
  }

  boolean takesPart(Nickname player) {
    return players().containsKey(player);
  }

  Optional<Press> pressOf(Nickname player) {
    return presses.stream().filter(press -> press.player().equals(player)).findFirst();
  }

  boolean everyoneHasPressed() {
    return players().keySet().stream().allMatch(player -> pressOf(player).isPresent());
  }
}

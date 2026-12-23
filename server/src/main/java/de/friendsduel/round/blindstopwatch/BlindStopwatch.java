package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A blind stopwatch round. The stops of the running heat stay on the server until it is scored; the
 * views show only whether the viewer has stopped.
 *
 * @param targets the target of every heat in seconds, drawn at the start
 * @param heat the running heat, counted from 0
 * @param stops the stops of the running heat
 * @param removed players the room admin removed during the round
 * @param roundPoints the points of all heats scored so far
 */
record BlindStopwatch(
    BlindStopwatchSettings settings,
    Map<Team, List<Nickname>> teams,
    List<Integer> targets,
    int heat,
    StopwatchPhase phase,
    List<Stop> stops,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  BlindStopwatch in(StopwatchPhase next) {
    return new BlindStopwatch(settings, teams, targets, heat, next, stops, removed, roundPoints);
  }

  BlindStopwatch with(Stop stop) {
    return new BlindStopwatch(
        settings,
        teams,
        targets,
        heat,
        phase,
        Stream.concat(stops.stream(), Stream.of(stop)).toList(),
        removed,
        roundPoints);
  }

  BlindStopwatch without(Nickname player) {
    return new BlindStopwatch(
        settings,
        teams,
        targets,
        heat,
        phase,
        stops.stream().filter(stop -> !stop.player().equals(player)).toList(),
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  BlindStopwatch scored(StopwatchPhase.Showing showing) {
    Map<Team, Integer> sum = new EnumMap<>(Team.class);
    sum.putAll(roundPoints);
    showing.result().points().forEach((team, points) -> sum.merge(team, points, Integer::sum));
    return new BlindStopwatch(
        settings, teams, targets, heat, showing, stops, removed, Map.copyOf(sum));
  }

  BlindStopwatch nextHeat(StopwatchPhase running) {
    return new BlindStopwatch(
        settings, teams, targets, heat + 1, running, List.of(), removed, roundPoints);
  }

  boolean isLastHeat() {
    return heat == settings.rounds() - 1;
  }

  /** The target of the running heat in seconds. */
  int target() {
    return targets.get(Math.min(heat, targets.size() - 1));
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

  Optional<Stop> stopOf(Nickname player) {
    return stops.stream().filter(stop -> stop.player().equals(player)).findFirst();
  }

  boolean everyoneHasStopped() {
    return players().keySet().stream().allMatch(player -> stopOf(player).isPresent());
  }
}

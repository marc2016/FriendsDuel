package de.friendsduel.round.taprace;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * The state of a tap race round.
 *
 * @param heat the number of the heat, counted from 1
 * @param lanes the lanes of the current heat
 * @param racePoints alone: the race points of every player over the heats so far
 * @param heatsWon in the relay: the heats won per team so far
 */
record TapRace(
    TapRaceSettings settings,
    Map<Team, List<Nickname>> teams,
    Set<Nickname> removed,
    int heat,
    TapRacePhase phase,
    List<Lane> lanes,
    Map<String, Integer> racePoints,
    Map<Team, Integer> heatsWon) {

  TapRace in(TapRacePhase next) {
    return new TapRace(settings, teams, removed, heat, next, lanes, racePoints, heatsWon);
  }

  TapRace withLanes(List<Lane> next) {
    return new TapRace(settings, teams, removed, heat, phase, next, racePoints, heatsWon);
  }

  TapRace scored(TapRacePhase next, Map<String, Integer> points, Map<Team, Integer> won) {
    return new TapRace(settings, teams, removed, heat, next, lanes, points, won);
  }

  TapRace nextHeat(TapRacePhase countdown, Instant at) {
    return new TapRace(
        settings,
        teams,
        removed,
        heat + 1,
        countdown,
        lanesFor(settings, teams, removed, heat + 1, at),
        racePoints,
        heatsWon);
  }

  TapRace without(Nickname player, List<Lane> next) {
    Set<Nickname> nowRemoved = new HashSet<>(removed);
    nowRemoved.add(player);
    return new TapRace(
        settings, teams, Set.copyOf(nowRemoved), heat, phase, next, racePoints, heatsWon);
  }

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  boolean takesPart(Nickname player) {
    return !removed.contains(player)
        && teams.values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<Lane> laneRunBy(Nickname player) {
    return lanes.stream().filter(lane -> lane.runner().equals(Optional.of(player))).findFirst();
  }

  /** Lanes that still can move: not finished and with someone to run them. */
  boolean everyLaneDone() {
    return lanes.stream().allMatch(lane -> lane.finished() || lane.runner().isEmpty());
  }

  static List<Lane> lanesFor(
      TapRaceSettings settings,
      Map<Team, List<Nickname>> teams,
      Set<Nickname> removed,
      int heat,
      Instant at) {
    List<Lane> lanes = new ArrayList<>();
    if (settings.relay()) {
      Map<Team, List<Nickname>> playing = new HashMap<>();
      for (Team team : Team.values()) {
        playing.put(
            team,
            teams.getOrDefault(team, List.of()).stream()
                .filter(p -> !removed.contains(p))
                .toList());
      }
      int legs = Math.max(1, playing.values().stream().mapToInt(List::size).max().orElse(1));
      for (Team team : Team.values()) {
        if (!playing.get(team).isEmpty()) {
          lanes.add(
              new Lane(
                  team.name(),
                  team,
                  0,
                  null,
                  Relay.runnersOf(playing.get(team), legs, heat),
                  Bucket.emptyFrom(at)));
        }
      }
    } else {
      for (Team team : Team.values()) {
        for (Nickname player : teams.getOrDefault(team, List.of())) {
          if (!removed.contains(player)) {
            lanes.add(
                new Lane(player.value(), team, 0, null, List.of(player), Bucket.emptyFrom(at)));
          }
        }
      }
    }
    return List.copyOf(lanes);
  }
}

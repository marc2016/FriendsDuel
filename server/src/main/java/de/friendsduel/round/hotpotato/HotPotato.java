package de.friendsduel.round.hotpotato;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * The state of a hot potato round.
 *
 * @param pass the number of the pass, counted from 1
 * @param pops the passes that popped so far
 */
record HotPotato(
    HotPotatoSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    Set<Nickname> removed,
    int pass,
    HotPotatoPhase phase,
    List<Pop> pops) {

  HotPotato in(HotPotatoPhase next) {
    return new HotPotato(settings, teams, seed, removed, pass, next, pops);
  }

  HotPotato nextPass(HotPotatoPhase next) {
    return new HotPotato(settings, teams, seed, removed, pass + 1, next, pops);
  }

  HotPotato popped(HotPotatoPhase next, Pop pop) {
    List<Pop> all = new ArrayList<>(pops);
    all.add(pop);
    return new HotPotato(settings, teams, seed, removed, pass, next, List.copyOf(all));
  }

  HotPotato without(Nickname player) {
    Set<Nickname> nowRemoved = new HashSet<>(removed);
    nowRemoved.add(player);
    return new HotPotato(settings, teams, seed, Set.copyOf(nowRemoved), pass, phase, pops);
  }

  /** Every player of the round, red first; fixed for the round, removed players included. */
  List<Nickname> everyone() {
    List<Nickname> all = new ArrayList<>();
    for (Team team : Team.values()) {
      all.addAll(teams.getOrDefault(team, List.of()));
    }
    return List.copyOf(all);
  }

  List<Nickname> playing() {
    return everyone().stream().filter(player -> !removed.contains(player)).toList();
  }

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  Optional<Team> teamOf(Nickname player) {
    for (Team team : Team.values()) {
      if (teams.getOrDefault(team, List.of()).contains(player)) {
        return Optional.of(team);
      }
    }
    return Optional.empty();
  }

  /** The players of the other team who still play. */
  List<Nickname> opponentsOf(Nickname player) {
    return teamOf(player).map(team -> playersOf(other(team))).orElse(List.of());
  }

  boolean bothTeamsPlay() {
    return !playersOf(Team.RED).isEmpty() && !playersOf(Team.BLUE).isEmpty();
  }

  int popsAgainst(Team team) {
    return (int) pops.stream().filter(pop -> pop.team() == team).count();
  }

  static Team other(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }
}

package de.friendsduel.round.mappin;

import static java.util.function.Predicate.not;

import de.friendsduel.places.MapPlace;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A round of "Wo liegt das?". The places with their coordinates and the pins of the others stay on
 * the server; the views show only what is uncovered.
 */
record MapPin(
    MapPinSettings settings,
    Map<Team, List<Nickname>> teams,
    List<MapPlace> places,
    int current,
    MapPinPhase phase,
    List<PlayerPin> pins,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  MapPlace place() {
    return places.get(current);
  }

  boolean isLastPlace() {
    return current == places.size() - 1;
  }

  MapPin with(PlayerPin pin) {
    return changed(
        current,
        phase,
        Stream.concat(pinsWithout(pin.player()), Stream.of(pin)).toList(),
        removed,
        roundPoints);
  }

  MapPin in(MapPinPhase next) {
    return changed(current, next, pins, removed, roundPoints);
  }

  MapPin next(MapPinPhase pinning) {
    return changed(current + 1, pinning, List.of(), removed, roundPoints);
  }

  MapPin scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return changed(current, phase, pins, removed, Map.copyOf(sum));
  }

  MapPin without(Nickname player) {
    return changed(
        current,
        phase,
        pinsWithout(player).toList(),
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  private MapPin changed(
      int place,
      MapPinPhase next,
      List<PlayerPin> changedPins,
      Set<Nickname> gone,
      Map<Team, Integer> points) {
    return new MapPin(settings, teams, places, place, next, changedPins, gone, points);
  }

  private Stream<PlayerPin> pinsWithout(Nickname player) {
    return pins.stream().filter(pin -> !pin.player().equals(player));
  }

  List<Nickname> participantsOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream().filter(not(removed::contains)).toList();
  }

  Map<Nickname, Team> teamOfEachPlayer() {
    Map<Nickname, Team> teamOf = new HashMap<>();
    teams.forEach((team, players) -> players.forEach(player -> teamOf.put(player, team)));
    return teamOf;
  }

  boolean participates(Nickname player) {
    return Stream.of(Team.values()).anyMatch(team -> participantsOf(team).contains(player));
  }

  boolean everyoneLocked() {
    return Stream.of(Team.values())
        .flatMap(team -> participantsOf(team).stream())
        .allMatch(this::hasLocked);
  }

  boolean hasLocked(Nickname player) {
    return pinOf(player).filter(PlayerPin::locked).isPresent();
  }

  Optional<PlayerPin> pinOf(Nickname player) {
    return pins.stream().filter(pin -> pin.player().equals(player)).findFirst();
  }
}

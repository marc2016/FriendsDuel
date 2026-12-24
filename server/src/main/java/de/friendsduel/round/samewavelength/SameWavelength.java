package de.friendsduel.round.samewavelength;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.samewavelength.WavelengthPhase.Over;
import de.friendsduel.wavelength.WavelengthScale;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * The state of a wavelength round. {@code scales} and {@code targets} hold one entry for every slot
 * and never leave the server as a whole. {@code together} means that a team is too small to play
 * its own turns: then one gives the hint, everybody else sets a pointer and both teams score.
 * {@code givers} are all givers so far, the running one last.
 */
record SameWavelength(
    SameWavelengthSettings settings,
    Map<Team, List<Nickname>> teams,
    boolean together,
    Team startingTeam,
    List<WavelengthScale> scales,
    List<Integer> targets,
    @Nullable WavelengthTurn turn,
    WavelengthPhase phase,
    List<Nickname> givers,
    Map<Team, Integer> points,
    Set<Nickname> removed) {

  private static final int FEWEST_PLAYERS = 2;

  SameWavelength {
    teams = Map.copyOf(teams);
    scales = List.copyOf(scales);
    targets = List.copyOf(targets);
    givers = List.copyOf(givers);
    points = Map.copyOf(points);
    removed = Set.copyOf(removed);
  }

  static SameWavelength beforeTheFirstTurn(
      SameWavelengthSettings settings,
      Map<Team, List<Nickname>> teams,
      Team startingTeam,
      List<WavelengthScale> scales,
      List<Integer> targets) {
    boolean together =
        Stream.of(Team.values())
            .anyMatch(team -> teams.getOrDefault(team, List.of()).size() < FEWEST_PLAYERS);
    return new SameWavelength(
        settings,
        teams,
        together,
        startingTeam,
        scales,
        targets,
        null,
        new Over(),
        List.of(),
        Stream.of(Team.values()).collect(Collectors.toMap(team -> team, team -> 0)),
        Set.of());
  }

  WavelengthTurn running() {
    return Optional.ofNullable(turn).orElseThrow();
  }

  WavelengthScale scale() {
    return scales.get(running().slot());
  }

  int target() {
    return targets.get(running().slot());
  }

  boolean participates(Nickname player) {
    return !removed.contains(player)
        && teams.values().stream().anyMatch(members -> members.contains(player));
  }

  Optional<WavelengthRole> roleOf(Nickname player) {
    if (turn == null || !participates(player)) {
      return Optional.empty();
    }
    if (turn.giver().equals(player)) {
      return Optional.of(WavelengthRole.GIVER);
    }
    return Optional.of(
        together || teams.getOrDefault(turn.team(), List.of()).contains(player)
            ? WavelengthRole.GUESSER
            : WavelengthRole.OPPONENT);
  }

  boolean is(Nickname player, WavelengthRole role) {
    return roleOf(player).filter(known -> known == role).isPresent();
  }

  /** Whether the team has nothing more to set: every pointer is locked. */
  boolean everyPointerIsLocked() {
    return players(WavelengthRole.GUESSER).allMatch(running()::hasLocked);
  }

  boolean everyOpponentHasTipped() {
    return players(WavelengthRole.OPPONENT).allMatch(running()::hasTipped);
  }

  private Stream<Nickname> players(WavelengthRole role) {
    return teams.values().stream().flatMap(List::stream).filter(player -> is(player, role));
  }

  /** The next turn from this slot on that has enough players, with whoever gave least so far. */
  Optional<WavelengthTurn> turnFrom(int firstSlot) {
    return IntStream.range(firstSlot, scales.size())
        .mapToObj(slot -> {
          Team team = slot % 2 == 0 ? startingTeam : other(startingTeam);
          List<Nickname> playing = together ? everyoneInTurn() : remaining(team);
          return playing.size() < FEWEST_PLAYERS
              ? Optional.<WavelengthTurn>empty()
              : Optional.of(
                  WavelengthTurn.begun(slot, together ? null : team, leastOftenGiver(playing)));
        })
        .flatMap(Optional::stream)
        .findFirst();
  }

  private Nickname leastOftenGiver(List<Nickname> playing) {
    return playing.stream()
        .min(Comparator.comparingInt(player -> Collections.frequency(givers, player)))
        .orElseThrow();
  }

  private List<Nickname> remaining(Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  // The teams alternate as far as both have players left.
  private List<Nickname> everyoneInTurn() {
    List<Nickname> first = remaining(startingTeam);
    List<Nickname> second = remaining(other(startingTeam));
    List<Nickname> all = new ArrayList<>();
    for (int place = 0; place < Math.max(first.size(), second.size()); place++) {
      if (place < first.size()) {
        all.add(first.get(place));
      }
      if (place < second.size()) {
        all.add(second.get(place));
      }
    }
    return all;
  }

  static Team other(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  SameWavelength beginning(WavelengthTurn next, WavelengthPhase hinting) {
    return with(
        next, hinting, Stream.concat(givers.stream(), Stream.of(next.giver())).toList(), points);
  }

  SameWavelength in(WavelengthPhase next) {
    return with(turn, next, givers, points);
  }

  SameWavelength playing(WavelengthTurn changed) {
    return with(changed, phase, givers, points);
  }

  SameWavelength scoring(Map<Team, Integer> gained) {
    Map<Team, Integer> sum = new EnumMap<>(points);
    gained.forEach((team, more) -> sum.merge(team, more, Integer::sum));
    return with(turn, phase, givers, sum);
  }

  SameWavelength without(Nickname player) {
    return new SameWavelength(
        settings,
        teams,
        together,
        startingTeam,
        scales,
        targets,
        turn == null ? null : turn.without(player),
        phase,
        givers,
        points,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toSet()));
  }

  private SameWavelength with(
      @Nullable WavelengthTurn changedTurn,
      WavelengthPhase changedPhase,
      List<Nickname> changedGivers,
      Map<Team, Integer> changedPoints) {
    return new SameWavelength(
        settings,
        teams,
        together,
        startingTeam,
        scales,
        targets,
        changedTurn,
        changedPhase,
        changedGivers,
        changedPoints,
        removed);
  }
}

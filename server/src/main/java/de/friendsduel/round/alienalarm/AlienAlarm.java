package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * A round of alien alarm.
 *
 * @param half 1 or 2
 * @param defenders the team on the station in this half
 * @param hull what the station still holds
 * @param mostHull what it held at the start of the half
 * @param nextId the number of the next alien
 * @param tick the ticks played in this half
 * @param removed players the room admin removed during the round
 */
record AlienAlarm(
    AlienAlarmSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    int half,
    Team defenders,
    int hull,
    int mostHull,
    List<Defender> defending,
    List<Attacker> attacking,
    List<Gate> gates,
    List<Alien> aliens,
    int nextId,
    int tick,
    AlienAlarmPhase phase,
    Set<Nickname> removed,
    List<StationResult> results) {

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  boolean takesPart(Nickname player) {
    return !removed.contains(player)
        && teams.values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<Defender> defender(Nickname player) {
    return defending.stream().filter(each -> each.player().equals(player)).findFirst();
  }

  Optional<Attacker> attacker(Nickname player) {
    return attacking.stream().filter(each -> each.player().equals(player)).findFirst();
  }

  Section sectionOf(Nickname attacker) {
    List<Section> sections = Section.forAttackers(attacking.size());
    return IntStream.range(0, attacking.size())
        .filter(index -> attacking.get(index).player().equals(attacker))
        .mapToObj(sections::get)
        .findFirst()
        .orElseThrow();
  }

  /** What is left of the station in percent; a last rest still counts as one. */
  int left() {
    return mostHull == 0 ? 0 : (int) Math.ceil(hull * 100.0 / mostHull);
  }

  boolean isFull() {
    return aliens.size() + gates.size() >= AlienAlarmRules.MOST_ALIENS;
  }

  /** The moment of the current tick on the time line of the round. */
  Instant now() {
    return switch (phase) {
      case AlienAlarmPhase.Ready ready -> ready.timeLimit().start();
      case AlienAlarmPhase.Playing playing ->
          AlienAlarmRules.tickAfter(playing.timeLimit().start(), tick);
      case AlienAlarmPhase.Result result -> result.timeLimit().start();
      case AlienAlarmPhase.Over over -> Instant.EPOCH;
    };
  }

  AlienAlarm in(AlienAlarmPhase next) {
    return new AlienAlarm(
        settings, teams, seed, half, defenders, hull, mostHull, defending, attacking, gates, aliens,
        nextId, tick, next, removed, results);
  }

  AlienAlarm withDefender(Defender changed) {
    return with(
        hull,
        defending.stream()
            .map(each -> each.player().equals(changed.player()) ? changed : each)
            .toList(),
        attacking,
        gates,
        aliens,
        nextId,
        tick);
  }

  AlienAlarm withAttacker(Attacker changed) {
    return with(
        hull,
        defending,
        attacking.stream()
            .map(each -> each.player().equals(changed.player()) ? changed : each)
            .toList(),
        gates,
        aliens,
        nextId,
        tick);
  }

  AlienAlarm withGate(Gate gate) {
    return with(
        hull,
        defending,
        attacking,
        Stream.concat(gates.stream(), Stream.of(gate)).toList(),
        aliens,
        nextId,
        tick);
  }

  /** The defender nearest to the side of the attacker whose laser can be jammed. */
  Optional<Defender> nextToJam(Nickname attacker) {
    Section section = sectionOf(attacker);
    EdgePlace middle =
        EdgePlace.at(Math.floorMod((section.from() + section.to()) / 2, AlienAlarmRules.EDGE));
    return defending.stream()
        .filter(Defender::canBeJammed)
        .min(
            Comparator.comparingDouble(
                each -> Math.hypot(each.x() - middle.x(), each.y() - middle.y())));
  }

  AlienAlarm with(
      int nextHull,
      List<Defender> nextDefending,
      List<Attacker> nextAttacking,
      List<Gate> nextGates,
      List<Alien> nextAliens,
      int followingId,
      int nextTick) {
    return new AlienAlarm(
        settings,
        teams,
        seed,
        half,
        defenders,
        nextHull,
        mostHull,
        nextDefending,
        nextAttacking,
        nextGates,
        nextAliens,
        followingId,
        nextTick,
        phase,
        removed,
        results);
  }

  AlienAlarm without(Nickname player) {
    return new AlienAlarm(
        settings,
        teams,
        seed,
        half,
        defenders,
        hull,
        mostHull,
        defending.stream().filter(each -> !each.player().equals(player)).toList(),
        attacking.stream().filter(each -> !each.player().equals(player)).toList(),
        gates,
        aliens,
        nextId,
        tick,
        phase,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        results);
  }

  AlienAlarm finished(AlienAlarmPhase.Result result) {
    List<StationResult> all = new ArrayList<>(results);
    all.add(StationResult.of(defenders, left(), settings.points()));
    return new AlienAlarm(
        settings,
        teams,
        seed,
        half,
        defenders,
        hull,
        mostHull,
        defending,
        attacking,
        List.of(),
        List.of(),
        nextId,
        tick,
        result,
        removed,
        List.copyOf(all));
  }
}

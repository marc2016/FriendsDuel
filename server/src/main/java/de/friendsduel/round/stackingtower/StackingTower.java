package de.friendsduel.round.stackingtower;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.jspecify.annotations.Nullable;

/**
 * The state of a stacking tower round. All times are on the round's clock.
 *
 * @param anchor when the building time began, empty in the countdown; every swing begins a number
 *     of milliseconds after it
 */
record StackingTower(
    StackingTowerSettings settings,
    Map<Team, List<Nickname>> teams,
    Set<Nickname> removed,
    StackingPhase phase,
    @Nullable Instant anchor,
    Map<Team, Tower> towers) {

  StackingTower in(StackingPhase next) {
    return new StackingTower(settings, teams, removed, next, anchor, towers);
  }

  StackingTower anchoredAt(Instant at, StackingPhase next, Map<Team, Tower> started) {
    return new StackingTower(settings, teams, removed, next, at, Map.copyOf(started));
  }

  StackingTower with(Tower tower) {
    Map<Team, Tower> all = new EnumMap<>(Team.class);
    all.putAll(towers);
    all.put(tower.team(), tower);
    return new StackingTower(settings, teams, removed, phase, anchor, Map.copyOf(all));
  }

  StackingTower without(Nickname player) {
    Set<Nickname> nowRemoved = new HashSet<>(removed);
    nowRemoved.add(player);
    return new StackingTower(settings, teams, Set.copyOf(nowRemoved), phase, anchor, towers);
  }

  List<Nickname> membersOf(Team team) {
    return teams.getOrDefault(team, List.of());
  }

  Tower towerOf(Team team) {
    return towers.getOrDefault(team, Tower.emptyFor(team));
  }

  Optional<Team> teamOf(Nickname player) {
    for (Team team : Team.values()) {
      if (membersOf(team).contains(player)) {
        return Optional.of(team);
      }
    }
    return Optional.empty();
  }

  long buildEndMillis() {
    return settings.seconds() * 1000L;
  }

  long millisAfterAnchor(Instant at) {
    return anchor == null ? 0 : at.toEpochMilli() - anchor.toEpochMilli();
  }

  Instant afterAnchor(long millis) {
    return anchor == null ? Instant.EPOCH : anchor.plusMillis(millis);
  }

  /**
   * The tower after its brick fell or expired: the next player is at turn, and their brick swings
   * {@link StackingTowerRules#NEXT_BRICK_MILLIS} later if that is still in the building time.
   */
  Tower advanced(Tower tower, long atMillis) {
    List<Nickname> members = membersOf(tower.team());
    int next = members.isEmpty() ? -1 : Turns.next(members, removed, tower.turn());
    if (next < 0) {
      return tower.turnTo(-1, null);
    }
    long start = atMillis + StackingTowerRules.NEXT_BRICK_MILLIS;
    return tower.turnTo(
        next,
        start < buildEndMillis()
            ? new PendingBrick(tower.numbered() + 1, members.get(next), start)
            : null);
  }
}

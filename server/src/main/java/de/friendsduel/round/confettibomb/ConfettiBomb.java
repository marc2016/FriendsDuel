package de.friendsduel.round.confettibomb;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Review;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.IntStream;

/**
 * The state of a confetti bomb round.
 *
 * @param solved how many modules are solved; the next one is the one being worked on
 * @param clock the time of the whole bomb
 */
record ConfettiBomb(
    ConfettiBombSettings settings,
    Map<Team, List<Nickname>> teams,
    Set<Nickname> removed,
    List<BombModule> modules,
    int solved,
    int faults,
    TimeLimit clock,
    ConfettiBombPhase phase) {

  ConfettiBomb in(ConfettiBombPhase next) {
    return new ConfettiBomb(settings, teams, removed, modules, solved, faults, clock, next);
  }

  /** The module being worked on; only while defusing. */
  BombModule current() {
    return modules.get(solved);
  }

  ConfettiBomb withPuzzle(Puzzle puzzle) {
    return withCurrent(current().with(puzzle));
  }

  private ConfettiBomb withCurrent(BombModule module) {
    List<BombModule> next = new ArrayList<>(modules);
    next.set(solved, module);
    return new ConfettiBomb(
        settings, teams, removed, List.copyOf(next), solved, faults, clock, phase);
  }

  ConfettiBomb withCurrentSolved() {
    return new ConfettiBomb(settings, teams, removed, modules, solved + 1, faults, clock, phase);
  }

  /** A fault moves the whole clock back, so that the time bar jumps but keeps its length. */
  ConfettiBomb withFault() {
    ConfettiBomb counted = withCurrent(current().withOneMoreFault());
    TimeLimit shorter =
        new TimeLimit(
            clock.start().minus(ConfettiBombRules.FAULT_COSTS),
            clock.end().minus(ConfettiBombRules.FAULT_COSTS));
    return new ConfettiBomb(
        settings, teams, removed, counted.modules, solved, faults + 1, shorter, phase);
  }

  ConfettiBomb reviewed(BombOutcome outcome, Instant at) {
    int module = outcome == BombOutcome.DEFUSED ? hardestModule() : solved;
    return in(new Review(outcome, module, at.plus(ConfettiBombRules.REVIEW_SHOWN)));
  }

  /** The module with the most faults, the latest of them. */
  private int hardestModule() {
    return IntStream.range(0, modules.size())
        .boxed()
        .max(
            Comparator.<Integer>comparingInt(module -> modules.get(module).faults())
                .thenComparing(Comparator.naturalOrder()))
        .orElseThrow();
  }

  List<Nickname> playing() {
    List<Nickname> all = new ArrayList<>();
    for (Team team : Team.values()) {
      all.addAll(teams.getOrDefault(team, List.of()));
    }
    return all.stream().filter(player -> !removed.contains(player)).toList();
  }

  boolean enoughPlayers() {
    return playing().size() >= ConfettiBombRules.LEAST_PLAYERS;
  }

  /** Without a player: others take over their turns at the bomb and their entries. */
  ConfettiBomb without(Nickname player) {
    Set<Nickname> nowRemoved = new HashSet<>(removed);
    nowRemoved.add(player);
    ConfettiBomb left =
        new ConfettiBomb(
            settings, teams, Set.copyOf(nowRemoved), modules, solved, faults, clock, phase);
    if (!left.enoughPlayers()) {
      return left;
    }
    List<Nickname> players = left.playing();
    List<BombModule> staffed = new ArrayList<>(modules);
    for (int i = solved; i < staffed.size(); i++) {
      BombModule module = staffed.get(i);
      Nickname operator =
          module.operator().equals(player) ? substitute(staffed, i, players) : module.operator();
      staffed.set(i, module.staffedWith(operator, players));
    }
    return new ConfettiBomb(
        settings, teams, left.removed, List.copyOf(staffed), solved, faults, clock, phase);
  }

  /** Who was at the bomb least, if possible not just before or right after. */
  private static Nickname substitute(List<BombModule> modules, int module, List<Nickname> players) {
    List<Nickname> operators = modules.stream().map(BombModule::operator).toList();
    return players.stream()
        .min(
            Comparator.<Nickname, Boolean>comparing(player ->
                    (module > 0 && operators.get(module - 1).equals(player))
                        || (module + 1 < operators.size()
                            && operators.get(module + 1).equals(player)))
                .thenComparing(player -> Collections.frequency(operators, player)))
        .orElseThrow();
  }
}

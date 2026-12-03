package de.friendsduel.room;

import de.friendsduel.round.Round;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Predicate;

public record Match(
    Map<Team, Integer> scores,
    int roundIndex,
    Round<?> round,
    long seed,
    TurnOrder turnOrder,
    List<Nickname> ready,
    Pauses pauses,
    boolean roundSkipped) {

  static Match start(
      PlaylistEntry firstEntry,
      Map<Team, List<Nickname>> order,
      Predicate<Nickname> connected,
      Instant now,
      long seed,
      RoundStarter roundStarter) {
    TurnOrder firstTurnOrder = TurnOrder.fixedAt(order).forNextRound(connected);
    return new Match(
        Team.perTeam(team -> 0),
        0,
        roundStarter.start(firstEntry, roundStart(0, firstTurnOrder, now, seed)),
        seed,
        firstTurnOrder,
        List.of(),
        Pauses.none(),
        false);
  }

  Match withNextRound(
      PlaylistEntry entry, Predicate<Nickname> connected, Instant now, RoundStarter roundStarter) {
    int nextIndex = roundIndex + 1;
    TurnOrder nextTurnOrder = turnOrder.forNextRound(connected);
    return new Match(
        scores,
        nextIndex,
        roundStarter.start(entry, roundStart(nextIndex, nextTurnOrder, now, seed)),
        seed,
        nextTurnOrder,
        List.of(),
        pauses.forNextRound(),
        false);
  }

  Match withLateJoiner(Nickname player, Team team) {
    return withTurnOrder(turnOrder.withLateJoiner(player, team), ready);
  }

  Match withoutPlayer(Nickname player) {
    return withTurnOrder(turnOrder.without(player), TurnOrder.withoutPlayer(ready, player));
  }

  Match withPlayerMovedTo(Nickname player, Team team) {
    return withTurnOrder(turnOrder.without(player).withLateJoiner(player, team), ready);
  }

  Match withReady(Nickname player) {
    if (ready.contains(player)) {
      return this;
    }
    return withTurnOrder(turnOrder, TurnOrder.appended(ready, player));
  }

  Match pausedAt(Instant now, PauseCause cause) {
    return withPauses(pauses.pausedAt(now, cause));
  }

  Match resumedAt(Instant now, List<Team> missingTeams) {
    return withPauses(pauses.resumedAt(now, missingTeams));
  }

  Match withTurnEndingOnResume() {
    return withPauses(pauses.withTurnEndingOnResume());
  }

  Match withTeamsBack(List<Team> missingTeams) {
    return withPauses(pauses.withTeamsBack(missingTeams));
  }

  Match withScore(Team team, int points) {
    return new Match(
        Team.perTeam(each -> each == team ? points : scores.get(each)),
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        pauses,
        roundSkipped);
  }

  Match withRoundSkipped() {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        pauses.withoutTurnEndingOnResume(),
        true);
  }

  boolean takesPartInTheRound(Nickname player) {
    return turnOrder.takesPartInTheRound(player);
  }

  Optional<TimeLimit> timeLimit() {
    return round.timeLimit().map(pauses::shifted);
  }

  Optional<Instant> wakeUpAt() {
    return round.wakeUpAt().map(pauses::shifted);
  }

  boolean isOver() {
    return roundSkipped || round.pointsOnceOver().isPresent();
  }

  Optional<Team> leader() {
    if (scores.values().stream().distinct().count() == 1) {
      return Optional.empty();
    }
    return scores.entrySet().stream().max(Map.Entry.comparingByValue()).map(Map.Entry::getKey);
  }

  RoundStep<Match> after(RoundEvent event, int multiplier) {
    if (isOver()) {
      return RoundStep.withoutEffects(this);
    }
    RoundStep<? extends Round<?>> step = round.after(event);
    Round<?> roundAfter = step.state();
    Map<Team, Integer> pointsOfRound = roundAfter.pointsOnceOver().orElse(Map.of());
    return new RoundStep<>(
        new Match(
            Team.perTeam(
                team -> scores.get(team) + multiplier * pointsOfRound.getOrDefault(team, 0)),
            roundIndex,
            roundAfter,
            seed,
            turnOrder,
            ready,
            pauses,
            roundSkipped),
        step.effects());
  }

  private Match withTurnOrder(TurnOrder changedTurnOrder, List<Nickname> changedReady) {
    return new Match(
        scores, roundIndex, round, seed, changedTurnOrder, changedReady, pauses, roundSkipped);
  }

  private Match withPauses(Pauses changedPauses) {
    return new Match(
        scores, roundIndex, round, seed, turnOrder, ready, changedPauses, roundSkipped);
  }

  // Each round draws its chance from its own seed, so that rounds do not repeat each other.
  private static RoundStart roundStart(int index, TurnOrder turnOrder, Instant now, long seed) {
    return new RoundStart(turnOrder.lineUp(), now, seed + index);
  }
}

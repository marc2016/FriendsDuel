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
import java.util.stream.Stream;

public record Match(
    Map<Team, Integer> scores,
    int roundIndex,
    Round<?> round,
    long seed,
    TurnOrder turnOrder,
    List<Nickname> ready,
    Pauses pauses,
    boolean roundSkipped,
    List<RoundTally> tallies,
    List<ScoreCorrection> corrections) {

  // Evenings saved before they kept their rounds and corrections have none of either.
  public Match {
    if (tallies == null) {
      tallies = List.of();
    }
    if (corrections == null) {
      corrections = List.of();
    }
  }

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
        false,
        List.of(),
        List.of());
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
        false,
        tallies,
        corrections);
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

  Match withScoreCorrected(Team team, int amount) {
    return new Match(
        Team.perTeam(each -> scores.get(each) + (each == team ? amount : 0)),
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        pauses,
        roundSkipped,
        tallies,
        appended(corrections, new ScoreCorrection(roundIndex, team, amount)));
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
        true,
        appended(tallies, new RoundTally(roundIndex, Map.of(), true)),
        corrections);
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
    Optional<Map<Team, Integer>> pointsOfRound =
        roundAfter
            .pointsOnceOver()
            .map(points -> Team.perTeam(team -> multiplier * points.getOrDefault(team, 0)));
    return new RoundStep<>(
        new Match(
            Team.perTeam(
                team -> scores.get(team) + pointsOfRound.map(points -> points.get(team)).orElse(0)),
            roundIndex,
            roundAfter,
            seed,
            turnOrder,
            ready,
            pauses,
            roundSkipped,
            pointsOfRound
                .map(points -> appended(tallies, new RoundTally(roundIndex, points, false)))
                .orElse(tallies),
            corrections),
        step.effects());
  }

  private Match withTurnOrder(TurnOrder changedTurnOrder, List<Nickname> changedReady) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        changedTurnOrder,
        changedReady,
        pauses,
        roundSkipped,
        tallies,
        corrections);
  }

  private Match withPauses(Pauses changedPauses) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        changedPauses,
        roundSkipped,
        tallies,
        corrections);
  }

  private static <T> List<T> appended(List<T> list, T element) {
    return Stream.concat(list.stream(), Stream.of(element)).toList();
  }

  // Each round draws its chance from its own seed, so that rounds do not repeat each other.
  private static RoundStart roundStart(int index, TurnOrder turnOrder, Instant now, long seed) {
    return new RoundStart(turnOrder.lineUp(), now, seed + index);
  }
}

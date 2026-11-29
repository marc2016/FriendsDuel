package de.friendsduel.room;

import de.friendsduel.round.Round;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public record Match(
    Map<Team, Integer> scores,
    int roundIndex,
    Round<?> round,
    long seed,
    Map<Team, List<Nickname>> order,
    Map<Team, List<Nickname>> lineUp,
    List<Nickname> ready) {

  static Match start(
      PlaylistEntry firstEntry,
      Map<Team, List<Nickname>> order,
      Predicate<Nickname> connected,
      Instant now,
      long seed,
      RoundStarter roundStarter) {
    Map<Team, List<Nickname>> firstLineUp =
        perTeam(team -> nextConnectedFirst(order.get(team), connected));
    return new Match(
        perTeam(team -> 0),
        0,
        roundStarter.start(firstEntry, roundStart(0, firstLineUp, now, seed)),
        seed,
        order,
        firstLineUp,
        List.of());
  }

  Match withNextRound(
      PlaylistEntry entry, Predicate<Nickname> connected, Instant now, RoundStarter roundStarter) {
    int nextIndex = roundIndex + 1;
    Map<Team, List<Nickname>> nextLineUp =
        perTeam(team ->
            nextConnectedFirst(
                startingAfterTheFrontOf(lineUp.get(team), order.get(team)), connected));
    return new Match(
        scores,
        nextIndex,
        roundStarter.start(entry, roundStart(nextIndex, nextLineUp, now, seed)),
        seed,
        order,
        nextLineUp,
        List.of());
  }

  Match withLateJoiner(Nickname player, Team team) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        perTeam(each -> each == team ? appended(order.get(each), player) : order.get(each)),
        lineUp,
        ready);
  }

  Match withoutPlayer(Nickname player) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        perTeam(team -> order.get(team).stream().filter(each -> !each.equals(player)).toList()),
        lineUp,
        ready);
  }

  Match withReady(Nickname player) {
    if (ready.contains(player)) {
      return this;
    }
    return new Match(scores, roundIndex, round, seed, order, lineUp, appended(ready, player));
  }

  boolean takesPartInTheRound(Nickname player) {
    return lineUp.values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<TimeLimit> timeLimit() {
    return round.timeLimit();
  }

  boolean isOver() {
    return round.pointsOnceOver().isPresent();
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
            perTeam(team -> scores.get(team) + multiplier * pointsOfRound.getOrDefault(team, 0)),
            roundIndex,
            roundAfter,
            seed,
            order,
            lineUp,
            ready),
        step.effects());
  }

  // Each round draws its chance from its own seed, so that rounds do not repeat each other.
  private static RoundStart roundStart(
      int index, Map<Team, List<Nickname>> lineUp, Instant now, long seed) {
    return new RoundStart(lineUp, now, seed + index);
  }

  private static List<Nickname> startingAfterTheFrontOf(
      List<Nickname> previousLineUp, List<Nickname> order) {
    return rotated(
        order, previousLineUp.isEmpty() ? 0 : order.indexOf(previousLineUp.getFirst()) + 1);
  }

  private static List<Nickname> nextConnectedFirst(
      List<Nickname> lineUp, Predicate<Nickname> connected) {
    return rotated(
        lineUp,
        IntStream.range(0, lineUp.size())
            .filter(position -> connected.test(lineUp.get(position)))
            .findFirst()
            .orElse(0));
  }

  private static List<Nickname> appended(List<Nickname> players, Nickname player) {
    return Stream.concat(players.stream(), Stream.of(player)).toList();
  }

  private static List<Nickname> rotated(List<Nickname> players, int newFirst) {
    return Stream.concat(
            players.subList(newFirst, players.size()).stream(),
            players.subList(0, newFirst).stream())
        .toList();
  }

  private static <T> Map<Team, T> perTeam(Function<Team, T> valueOfTeam) {
    return Arrays.stream(Team.values())
        .collect(Collectors.toUnmodifiableMap(Function.identity(), valueOfTeam));
  }
}

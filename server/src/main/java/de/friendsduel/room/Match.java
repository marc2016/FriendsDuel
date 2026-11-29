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
import java.util.stream.Collectors;

public record Match(Map<Team, Integer> scores, int roundIndex, Round<?> round, long seed) {

  static Match start(
      PlaylistEntry firstEntry,
      Map<Team, List<Nickname>> teams,
      Instant now,
      long seed,
      RoundStarter roundStarter) {
    return new Match(
        perTeam(team -> 0),
        0,
        roundStarter.start(firstEntry, roundStart(0, teams, now, seed)),
        seed);
  }

  Match withNextRound(
      PlaylistEntry entry,
      Map<Team, List<Nickname>> teams,
      Instant now,
      RoundStarter roundStarter) {
    int nextIndex = roundIndex + 1;
    return new Match(
        scores,
        nextIndex,
        roundStarter.start(entry, roundStart(nextIndex, teams, now, seed)),
        seed);
  }

  Optional<TimeLimit> timeLimit() {
    return round.timeLimit();
  }

  boolean isOver() {
    return round.pointsOnceOver().isPresent();
  }

  public Optional<Team> winner() {
    if (!isOver() || scores.values().stream().distinct().count() == 1) {
      return Optional.empty();
    }
    return scores.entrySet().stream().max(Map.Entry.comparingByValue()).map(Map.Entry::getKey);
  }

  RoundStep<Match> after(RoundEvent event, int multiplier) {
    RoundStep<? extends Round<?>> step = round.after(event);
    Round<?> roundAfter = step.state();
    Map<Team, Integer> pointsOfRound = roundAfter.pointsOnceOver().orElse(Map.of());
    return new RoundStep<>(
        new Match(
            perTeam(team -> scores.get(team) + multiplier * pointsOfRound.getOrDefault(team, 0)),
            roundIndex,
            roundAfter,
            seed),
        step.effects());
  }

  // Each round draws its chance from its own seed, so that rounds do not repeat each other.
  private static RoundStart roundStart(
      int index, Map<Team, List<Nickname>> teams, Instant now, long seed) {
    return new RoundStart(teams, now, seed + index);
  }

  private static Map<Team, Integer> perTeam(Function<Team, Integer> points) {
    return Arrays.stream(Team.values())
        .collect(Collectors.toUnmodifiableMap(Function.identity(), points));
  }
}

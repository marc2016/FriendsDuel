package de.friendsduel.room;

import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

public record Pauses(
    Instant pausedSince, Duration timeShift, List<Team> resumedWithout, boolean turnEndsOnResume) {

  static Pauses none() {
    return new Pauses(null, Duration.ZERO, List.of(), false);
  }

  public boolean isPaused() {
    return pausedSince != null;
  }

  boolean isDueFor(List<Team> missingTeams) {
    return !isPaused() && !resumedWithout.containsAll(missingTeams);
  }

  Pauses pausedAt(Instant now) {
    return new Pauses(now, timeShift, resumedWithout, turnEndsOnResume);
  }

  Pauses resumedAt(Instant now, List<Team> missingTeams) {
    return new Pauses(
        null, timeShift.plus(Duration.between(pausedSince, now)), List.copyOf(missingTeams), false);
  }

  Pauses withTurnEndingOnResume() {
    return new Pauses(pausedSince, timeShift, resumedWithout, true);
  }

  Pauses withTeamsBack(List<Team> missingTeams) {
    return new Pauses(
        pausedSince,
        timeShift,
        resumedWithout.stream().filter(missingTeams::contains).toList(),
        turnEndsOnResume);
  }

  Pauses forNextRound() {
    return new Pauses(pausedSince, Duration.ZERO, resumedWithout, false);
  }

  TimeLimit shifted(TimeLimit timeLimit) {
    return new TimeLimit(timeLimit.start().plus(timeShift), timeLimit.end().plus(timeShift));
  }
}

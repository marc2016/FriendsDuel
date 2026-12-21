package de.friendsduel.room;

import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

public record Pauses(
    Instant pausedSince,
    Duration timeShift,
    List<Team> resumedWithout,
    boolean turnEndsOnResume,
    PauseCause cause,
    List<Greeting> greetings) {

  // Pauses saved before they kept their greetings have none.
  public Pauses {
    if (greetings == null) {
      greetings = List.of();
    }
  }

  static Pauses none() {
    return new Pauses(null, Duration.ZERO, List.of(), false, null, List.of());
  }

  public boolean isPaused() {
    return pausedSince != null;
  }

  boolean isDueFor(List<Team> missingTeams) {
    return !isPaused() && !resumedWithout.containsAll(missingTeams);
  }

  // Pauses saved before they kept their cause have none.
  public boolean isForMissingTeam() {
    return cause == PauseCause.MISSING_TEAM;
  }

  public boolean isIntro() {
    return isPaused() && cause == PauseCause.INTRO;
  }

  public boolean isStandings() {
    return isPaused() && cause == PauseCause.STANDINGS;
  }

  public boolean isLead() {
    return isPaused() && cause == PauseCause.LEAD;
  }

  Pauses withCause(PauseCause pauseCause) {
    return new Pauses(
        pausedSince, timeShift, resumedWithout, turnEndsOnResume, pauseCause, greetings);
  }

  Pauses pausedAt(Instant now, PauseCause pauseCause) {
    return new Pauses(now, timeShift, resumedWithout, turnEndsOnResume, pauseCause, List.of());
  }

  Pauses inIntroAt(Instant now, List<Greeting> introGreetings) {
    return new Pauses(
        now, timeShift, resumedWithout, turnEndsOnResume, PauseCause.INTRO, introGreetings);
  }

  Pauses resumedAt(Instant now, List<Team> missingTeams) {
    return new Pauses(
        null,
        timeShift.plus(Duration.between(pausedSince, now)),
        List.copyOf(missingTeams),
        false,
        null,
        List.of());
  }

  Pauses withTurnEndingOnResume() {
    return new Pauses(pausedSince, timeShift, resumedWithout, true, cause, greetings);
  }

  Pauses withoutTurnEndingOnResume() {
    return new Pauses(pausedSince, timeShift, resumedWithout, false, cause, greetings);
  }

  Pauses withTeamsBack(List<Team> missingTeams) {
    return new Pauses(
        pausedSince,
        timeShift,
        resumedWithout.stream().filter(missingTeams::contains).toList(),
        turnEndsOnResume,
        cause,
        greetings);
  }

  Pauses forNextRound() {
    return new Pauses(pausedSince, Duration.ZERO, resumedWithout, false, cause, greetings);
  }

  // The round runs on its own time: server time without the time it was paused so far, which
  // stands still at the start of a pause.
  Instant roundTimeAt(Instant now) {
    return (isPaused() ? pausedSince : now).minus(timeShift);
  }

  TimeLimit shifted(TimeLimit timeLimit) {
    return new TimeLimit(shifted(timeLimit.start()), shifted(timeLimit.end()));
  }

  Instant shifted(Instant moment) {
    return moment.plus(timeShift);
  }
}

package de.friendsduel.room;

import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record Pauses(
    Instant pausedSince,
    Duration timeShift,
    List<Team> resumedWithout,
    boolean turnEndsOnResume,
    PauseCause cause,
    List<Greeting> greetings,
    @Nullable Instant endsAt) {

  // Pauses saved before they kept their greetings have none.
  public Pauses {
    if (greetings == null) {
      greetings = List.of();
    }
  }

  static Pauses none() {
    return new Pauses(null, Duration.ZERO, List.of(), false, null, List.of(), null);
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

  public boolean isReading() {
    return isPaused() && cause == PauseCause.READING;
  }

  public boolean isLead() {
    return isPaused() && cause == PauseCause.LEAD;
  }

  /** Whether the pause ends by itself: a scene of the show, or a break the room admin has ended. */
  public boolean isEnding() {
    return isPaused() && endsAt != null;
  }

  // Everything stands still until the end; whoever is missing by now is not waited for.
  Pauses endingAt(Instant end, List<Team> missingTeams) {
    return new Pauses(
        pausedSince, timeShift, List.copyOf(missingTeams), turnEndsOnResume, cause, greetings, end);
  }

  // A pause with a new cause has no end yet.
  Pauses withCause(PauseCause pauseCause) {
    return new Pauses(
        pausedSince, timeShift, resumedWithout, turnEndsOnResume, pauseCause, greetings, null);
  }

  Pauses pausedAt(Instant now, PauseCause pauseCause) {
    return new Pauses(
        now, timeShift, resumedWithout, turnEndsOnResume, pauseCause, List.of(), null);
  }

  Pauses inIntroAt(Instant now, List<Greeting> introGreetings) {
    return new Pauses(
        now, timeShift, resumedWithout, turnEndsOnResume, PauseCause.INTRO, introGreetings, null);
  }

  Pauses resumedAt(Instant now, List<Team> missingTeams) {
    return new Pauses(
        null,
        timeShift.plus(Duration.between(pausedSince, now)),
        List.copyOf(missingTeams),
        false,
        null,
        List.of(),
        null);
  }

  Pauses withTurnEndingOnResume() {
    return new Pauses(pausedSince, timeShift, resumedWithout, true, cause, greetings, endsAt);
  }

  Pauses withoutTurnEndingOnResume() {
    return new Pauses(pausedSince, timeShift, resumedWithout, false, cause, greetings, endsAt);
  }

  Pauses withTeamsBack(List<Team> missingTeams) {
    return new Pauses(
        pausedSince,
        timeShift,
        resumedWithout.stream().filter(missingTeams::contains).toList(),
        turnEndsOnResume,
        cause,
        greetings,
        endsAt);
  }

  Pauses forNextRound() {
    return new Pauses(pausedSince, Duration.ZERO, resumedWithout, false, cause, greetings, endsAt);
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

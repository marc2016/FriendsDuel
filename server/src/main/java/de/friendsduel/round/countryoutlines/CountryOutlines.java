package de.friendsduel.round.countryoutlines;

import static java.util.function.Predicate.not;

import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.countryoutlines.OutlinePhase.Guessing;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** A round of "Ländersache". The entries stay on the server; the views show only the hints. */
record CountryOutlines(
    CountryOutlinesSettings settings,
    Map<Team, List<Nickname>> teams,
    List<OutlineEntry> entries,
    int current,
    OutlinePhase phase,
    List<OutlineGuess> guesses,
    Set<Nickname> removed,
    Map<Team, Integer> points) {

  /** The neighbours and the sea, the capital, the first letter. */
  static final int HINTS = 3;

  static int pointsWith(int hints) {
    return HINTS + 1 - hints;
  }

  OutlineEntry entry() {
    return entries.get(current);
  }

  boolean isLast() {
    return current >= entries.size() - 1;
  }

  CountryOutlines in(OutlinePhase next) {
    return new CountryOutlines(settings, teams, entries, current, next, guesses, removed, points);
  }

  CountryOutlines next(Guessing guessing) {
    return new CountryOutlines(
        settings, teams, entries, current + 1, guessing, List.of(), removed, points);
  }

  CountryOutlines with(OutlineGuess guess) {
    Map<Team, Integer> sum = new EnumMap<>(points);
    sum.merge(guess.team(), guess.points(), Integer::sum);
    return new CountryOutlines(
        settings,
        teams,
        entries,
        current,
        phase,
        Stream.concat(guesses.stream(), Stream.of(guess)).toList(),
        removed,
        Map.copyOf(sum));
  }

  CountryOutlines without(Nickname player) {
    return new CountryOutlines(
        settings,
        teams,
        entries,
        current,
        phase,
        guesses,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        points);
  }

  List<Nickname> participantsOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream().filter(not(removed::contains)).toList();
  }

  Optional<Team> teamOf(Nickname player) {
    return Arrays.stream(Team.values())
        .filter(team -> participantsOf(team).contains(player))
        .findFirst();
  }

  /** The right guess of the team; only its first one counts. */
  Optional<OutlineGuess> solutionOf(Team team) {
    return guesses.stream().filter(guess -> guess.right() && guess.team() == team).findFirst();
  }

  boolean hasTried(Nickname player, int hints) {
    return guesses.stream()
        .anyMatch(guess -> guess.player().equals(player) && guess.hints() == hints);
  }

  /** The players who still look for the answer, whether or not they may guess right now. */
  Stream<Nickname> searching() {
    return Arrays.stream(Team.values())
        .filter(team -> solutionOf(team).isEmpty())
        .flatMap(team -> participantsOf(team).stream());
  }
}

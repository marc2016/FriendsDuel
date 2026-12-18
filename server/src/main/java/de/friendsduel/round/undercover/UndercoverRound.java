package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.undercover.WordPair;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * The state of a round of Undercover. Holds the word pairs of all passes; only the server sees it.
 *
 * @param spies the spies of the passes so far, in order
 * @param pass the pass that runs, null before the first and in a round that ended at once
 */
record UndercoverRound(
    UndercoverSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    List<WordPair> pairs,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints,
    List<Nickname> spies,
    @Nullable Pass pass,
    UndercoverPhase phase) {

  UndercoverRound in(UndercoverPhase next) {
    return new UndercoverRound(
        settings, teams, seed, pairs, removed, roundPoints, spies, pass, next);
  }

  UndercoverRound with(Pass changed) {
    return new UndercoverRound(
        settings, teams, seed, pairs, removed, roundPoints, spies, changed, phase);
  }

  UndercoverRound startingPass(Pass next, UndercoverPhase reading) {
    return new UndercoverRound(
        settings,
        teams,
        seed,
        pairs,
        removed,
        roundPoints,
        Stream.concat(spies.stream(), Stream.of(next.spy())).toList(),
        next,
        reading);
  }

  UndercoverRound without(Nickname player) {
    return new UndercoverRound(
        settings,
        teams,
        seed,
        pairs,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints,
        spies,
        pass,
        phase);
  }

  UndercoverRound scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return new UndercoverRound(
        settings, teams, seed, pairs, removed, Map.copyOf(sum), spies, pass, phase);
  }

  Pass currentPass() {
    if (pass == null) {
      throw new IllegalStateException("No pass is running.");
    }
    return pass;
  }

  /** Every player of the round with a number that stays the same all round: red, then blue. */
  List<Nickname> numbered() {
    return Arrays.stream(Team.values())
        .flatMap(team -> teams.getOrDefault(team, List.of()).stream())
        .toList();
  }

  Optional<Nickname> playerNumbered(int number) {
    List<Nickname> all = numbered();
    return number >= 0 && number < all.size() ? Optional.of(all.get(number)) : Optional.empty();
  }

  boolean takesPart(Nickname player) {
    return numbered().contains(player) && !removed.contains(player);
  }

  List<Nickname> remainingPlayers() {
    return numbered().stream().filter(this::takesPart).toList();
  }

  Map<Team, List<Nickname>> remainingTeams() {
    Map<Team, List<Nickname>> remaining = new EnumMap<>(Team.class);
    teams.forEach(
        (team, players) -> remaining.put(team, players.stream().filter(this::takesPart).toList()));
    return Map.copyOf(remaining);
  }

  Team teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst()
        .orElseThrow();
  }

  /** The votes whose voter and suspect are both still in the round. */
  List<Vote> validVotes() {
    return currentPass().votes().stream()
        .filter(vote -> takesPart(vote.voter()) && takesPart(vote.suspect()))
        .toList();
  }

  boolean everyoneVoted() {
    List<Vote> valid = validVotes();
    return remainingPlayers().stream()
        .allMatch(player -> valid.stream().anyMatch(vote -> vote.voter().equals(player)));
  }

  @Nullable Nickname atClue() {
    return phase instanceof UndercoverPhase.Clue clue && pass != null
        ? pass.order().get(clue.index())
        : null;
  }

  boolean onLastPass() {
    return pass == null || pass.number() >= pairs.size() - 1;
  }
}

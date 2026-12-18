package de.friendsduel.round.bluffgame;

import static java.util.function.Predicate.not;

import de.friendsduel.bluff.BluffQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A round of the bluff quiz. The questions with their answers, forms and decoys stay on the server;
 * the views show only what is uncovered.
 */
record BluffGame(
    BluffGameSettings settings,
    Map<Team, List<Nickname>> teams,
    List<BluffQuestion> questions,
    int current,
    BluffPhase phase,
    List<PlayerBluff> bluffs,
    Set<Nickname> hitTruth,
    List<PlayerVote> votes,
    long seed,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  BluffQuestion question() {
    return questions.get(current);
  }

  BluffGame in(BluffPhase next) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        next,
        bluffs,
        hitTruth,
        votes,
        seed,
        removed,
        roundPoints);
  }

  BluffGame with(PlayerBluff bluff) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        Stream.concat(bluffs.stream(), Stream.of(bluff)).toList(),
        hitTruth,
        votes,
        seed,
        removed,
        roundPoints);
  }

  BluffGame hittingTruth(Nickname player) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        bluffs,
        added(hitTruth, player),
        votes,
        seed,
        removed,
        roundPoints);
  }

  BluffGame with(PlayerVote vote) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        bluffs,
        hitTruth,
        Stream.concat(votes.stream(), Stream.of(vote)).toList(),
        seed,
        removed,
        roundPoints);
  }

  boolean isLastQuestion() {
    return current == questions.size() - 1;
  }

  BluffGame next(BluffPhase bluffing) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current + 1,
        bluffing,
        List.of(),
        Set.of(),
        List.of(),
        seed,
        removed,
        roundPoints);
  }

  BluffGame scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        bluffs,
        hitTruth,
        votes,
        seed,
        removed,
        Map.copyOf(sum));
  }

  BluffGame without(Nickname player) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        bluffs,
        hitTruth,
        votes,
        seed,
        added(removed, player),
        roundPoints);
  }

  BluffGame withoutBluffOf(Nickname player) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        bluffs.stream().filter(bluff -> !bluff.player().equals(player)).toList(),
        hitTruth,
        votes,
        seed,
        removed,
        roundPoints);
  }

  BluffGame withoutVoteOf(Nickname player) {
    return new BluffGame(
        settings,
        teams,
        questions,
        current,
        phase,
        bluffs,
        hitTruth,
        votes.stream().filter(vote -> !vote.player().equals(player)).toList(),
        seed,
        removed,
        roundPoints);
  }

  private static Set<Nickname> added(Set<Nickname> players, Nickname player) {
    return Stream.concat(players.stream(), Stream.of(player))
        .collect(Collectors.toUnmodifiableSet());
  }

  Map<Team, List<Nickname>> participants() {
    Map<Team, List<Nickname>> participants = new EnumMap<>(Team.class);
    teams.forEach((team, players) ->
        participants.put(team, players.stream().filter(not(removed::contains)).toList()));
    return Map.copyOf(participants);
  }

  Stream<Nickname> participantStream() {
    return participants().values().stream().flatMap(List::stream);
  }

  Map<Nickname, Team> teamOfEachPlayer() {
    Map<Nickname, Team> teamOf = new HashMap<>();
    teams.forEach((team, players) -> players.forEach(player -> teamOf.put(player, team)));
    return teamOf;
  }

  boolean participates(Nickname player) {
    return participantStream().anyMatch(player::equals);
  }

  boolean everyoneBluffed() {
    return participantStream().allMatch(player -> bluffOf(player).isPresent());
  }

  boolean everyoneVoted() {
    return participantStream().allMatch(player -> voteOf(player).isPresent());
  }

  Optional<PlayerBluff> bluffOf(Nickname player) {
    return bluffs.stream().filter(bluff -> bluff.player().equals(player)).findFirst();
  }

  Optional<PlayerVote> voteOf(Nickname player) {
    return votes.stream().filter(vote -> vote.player().equals(player)).findFirst();
  }
}

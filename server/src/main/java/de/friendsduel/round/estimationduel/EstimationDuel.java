package de.friendsduel.round.estimationduel;

import static java.util.function.Predicate.not;

import de.friendsduel.estimation.EstimationQuestion;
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
 * A round of the estimation duel. The questions with their right numbers stay on the server; the
 * views show only what is uncovered.
 */
record EstimationDuel(
    EstimationDuelSettings settings,
    Map<Team, List<Nickname>> teams,
    List<EstimationQuestion> questions,
    int current,
    EstimationPhase phase,
    List<PlayerEstimate> estimates,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  EstimationQuestion question() {
    return questions.get(current);
  }

  EstimationDuel with(PlayerEstimate estimate) {
    return new EstimationDuel(
        settings,
        teams,
        questions,
        current,
        phase,
        Stream.concat(estimates.stream(), Stream.of(estimate)).toList(),
        removed,
        roundPoints);
  }

  EstimationDuel in(EstimationPhase next) {
    return new EstimationDuel(
        settings, teams, questions, current, next, estimates, removed, roundPoints);
  }

  boolean isLastQuestion() {
    return current == questions.size() - 1;
  }

  EstimationDuel next(EstimationPhase estimating) {
    return new EstimationDuel(
        settings, teams, questions, current + 1, estimating, List.of(), removed, roundPoints);
  }

  EstimationDuel scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return new EstimationDuel(
        settings, teams, questions, current, phase, estimates, removed, Map.copyOf(sum));
  }

  EstimationDuel without(Nickname player) {
    return new EstimationDuel(
        settings,
        teams,
        questions,
        current,
        phase,
        estimates,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  EstimationDuel withoutEstimateOf(Nickname player) {
    return new EstimationDuel(
        settings,
        teams,
        questions,
        current,
        phase,
        estimates.stream().filter(estimate -> !estimate.player().equals(player)).toList(),
        removed,
        roundPoints);
  }

  Map<Team, List<Nickname>> participants() {
    Map<Team, List<Nickname>> participants = new EnumMap<>(Team.class);
    teams.forEach((team, players) ->
        participants.put(team, players.stream().filter(not(removed::contains)).toList()));
    return Map.copyOf(participants);
  }

  Map<Nickname, Team> teamOfEachPlayer() {
    Map<Nickname, Team> teamOf = new HashMap<>();
    teams.forEach((team, players) -> players.forEach(player -> teamOf.put(player, team)));
    return teamOf;
  }

  boolean everyoneEstimated() {
    return participants().values().stream()
        .flatMap(List::stream)
        .allMatch(player -> estimateOf(player).isPresent());
  }

  boolean participates(Nickname player) {
    return participants().values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<PlayerEstimate> estimateOf(Nickname player) {
    return estimates.stream().filter(estimate -> estimate.player().equals(player)).findFirst();
  }
}

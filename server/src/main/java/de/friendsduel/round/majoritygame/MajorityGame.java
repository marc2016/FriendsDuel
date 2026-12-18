package de.friendsduel.round.majoritygame;

import static java.util.function.Predicate.not;

import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

record MajorityGame(
    MajorityGameSettings settings,
    Map<Team, List<Nickname>> teams,
    List<MajorityQuestion> questions,
    int current,
    MajorityPhase phase,
    List<PlayerAnswer> answers,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  MajorityQuestion question() {
    return questions.get(current);
  }

  MajorityGame with(PlayerAnswer answer) {
    return new MajorityGame(
        settings,
        teams,
        questions,
        current,
        phase,
        Stream.concat(answers.stream(), Stream.of(answer)).toList(),
        removed,
        roundPoints);
  }

  MajorityGame in(MajorityPhase next) {
    return new MajorityGame(
        settings, teams, questions, current, next, answers, removed, roundPoints);
  }

  boolean isLastQuestion() {
    return current == questions.size() - 1;
  }

  MajorityGame next(MajorityPhase answering) {
    return new MajorityGame(
        settings, teams, questions, current + 1, answering, List.of(), removed, roundPoints);
  }

  MajorityGame scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return new MajorityGame(
        settings, teams, questions, current, phase, answers, removed, Map.copyOf(sum));
  }

  MajorityGame rescoring(Map<Team, Integer> before, Map<Team, Integer> after) {
    Map<Team, Integer> difference = new EnumMap<>(after);
    before.forEach((team, scored) -> difference.merge(team, -scored, Integer::sum));
    return scoring(difference);
  }

  MajorityGame without(Nickname player) {
    return new MajorityGame(
        settings,
        teams,
        questions,
        current,
        phase,
        answers,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  MajorityGame withoutAnswerOf(Nickname player) {
    return new MajorityGame(
        settings,
        teams,
        questions,
        current,
        phase,
        answers.stream().filter(answer -> !answer.player().equals(player)).toList(),
        removed,
        roundPoints);
  }

  Map<Team, List<Nickname>> participants() {
    Map<Team, List<Nickname>> participants = new EnumMap<>(Team.class);
    teams.forEach((team, players) ->
        participants.put(team, players.stream().filter(not(removed::contains)).toList()));
    return Map.copyOf(participants);
  }

  Team teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst()
        .orElseThrow();
  }

  boolean everyoneAnswered() {
    return participants().values().stream()
        .flatMap(List::stream)
        .allMatch(player -> answerOf(player).isPresent());
  }

  boolean participates(Nickname player) {
    return participants().values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<PlayerAnswer> answerOf(Nickname player) {
    return answers.stream().filter(answer -> answer.player().equals(player)).findFirst();
  }
}

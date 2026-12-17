package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;

record MajorityGame(
    MajorityGameSettings settings,
    Map<Team, List<Nickname>> teams,
    List<MajorityQuestion> questions,
    int current,
    MajorityPhase phase,
    List<PlayerAnswer> answers,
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
        roundPoints);
  }

  MajorityGame in(MajorityPhase next) {
    return new MajorityGame(settings, teams, questions, current, next, answers, roundPoints);
  }

  boolean isLastQuestion() {
    return current == questions.size() - 1;
  }

  MajorityGame next(MajorityPhase answering) {
    return new MajorityGame(
        settings, teams, questions, current + 1, answering, List.of(), roundPoints);
  }

  MajorityGame scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return new MajorityGame(settings, teams, questions, current, phase, answers, Map.copyOf(sum));
  }

  MajorityGame rescoring(Map<Team, Integer> before, Map<Team, Integer> after) {
    Map<Team, Integer> difference = new EnumMap<>(after);
    before.forEach((team, scored) -> difference.merge(team, -scored, Integer::sum));
    return scoring(difference);
  }

  Team teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst()
        .orElseThrow();
  }

  boolean everyoneAnswered() {
    return teams.values().stream()
        .flatMap(List::stream)
        .allMatch(player -> answerOf(player).isPresent());
  }

  boolean participates(Nickname player) {
    return teams.values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<PlayerAnswer> answerOf(Nickname player) {
    return answers.stream().filter(answer -> answer.player().equals(player)).findFirst();
  }
}

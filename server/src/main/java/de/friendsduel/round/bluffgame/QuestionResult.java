package de.friendsduel.round.bluffgame;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

/** The outcome of one question: who chose which answer, the points per answer and per team. */
record QuestionResult(List<AnswerResult> answers, Map<Team, Integer> points) {

  record AnswerResult(int number, List<Nickname> voters, int points) {}

  AnswerResult of(int number) {
    return answers.stream().filter(answer -> answer.number() == number).findFirst().orElseThrow();
  }
}

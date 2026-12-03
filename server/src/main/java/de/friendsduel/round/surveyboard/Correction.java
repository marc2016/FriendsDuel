package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.surveyboard.QuestionPlay.FaceoffAnswer;
import de.friendsduel.round.surveyboard.QuestionPlay.Stealing;
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import de.friendsduel.round.surveyboard.SurveyBoard.Result;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardAnswerAccepted;
import java.time.Instant;
import java.util.Map;
import java.util.stream.Stream;

record Correction(
    Nickname player, String input, QuestionPlay play, Map<Team, Integer> roundPoints) {

  RoundStep<SurveyBoard> accepted(SurveyBoard round, int position, Instant at) {
    SurveyBoard restored = round.restoredTo(this);
    RoundStep<SurveyBoard> hit =
        switch (play) {
          case FaceoffAnswer answer -> restored.faceoffHit(answer, player, input, position, at);
          case TeamTurn turn -> new TeamPlay(restored).hit(turn, player, input, position, at);
          case Stealing stealing ->
              new TeamPlay(restored).stolen(stealing, player, input, position, at);
          default -> throw new IllegalStateException("No answer to accept in " + play);
        };
    return new RoundStep<>(
        hit.state().withResult(new Result(player, input, SurveyBoardOutcome.ACCEPTED, position)),
        Stream.concat(
                Stream.of(new ForEveryone(new SurveyBoardAnswerAccepted(player.value(), position))),
                hit.effects().stream())
            .toList());
  }
}

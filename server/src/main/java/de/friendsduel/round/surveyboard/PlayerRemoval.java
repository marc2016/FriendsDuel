package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.surveyboard.QuestionPlay.Buzzing;
import de.friendsduel.round.surveyboard.QuestionPlay.Done;
import de.friendsduel.round.surveyboard.QuestionPlay.FaceoffAnswer;
import de.friendsduel.round.surveyboard.QuestionPlay.Intro;
import de.friendsduel.round.surveyboard.QuestionPlay.Reveal;
import de.friendsduel.round.surveyboard.QuestionPlay.Stealing;
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import de.friendsduel.round.surveyboard.QuestionPlay.Verdict;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

final class PlayerRemoval {

  private final SurveyBoard withoutPlayer;
  private final Nickname left;

  PlayerRemoval(SurveyBoard round, Nickname left) {
    this.withoutPlayer = round.without(left);
    this.left = left;
  }

  RoundStep<SurveyBoard> removed(Instant at) {
    QuestionPlay afterLeaving = afterLeaving(withoutPlayer.play());
    if (afterLeaving instanceof Stealing stealing && stealing.submitter().equals(left)) {
      Nickname next = successor();
      return next.equals(left)
          ? new TeamPlay(withoutPlayer).stealTimeUp(stealing, at)
          : RoundStep.withoutEffects(withoutPlayer.with(stealing.withSubmitter(next)));
    }
    return RoundStep.withoutEffects(withoutPlayer.with(afterLeaving));
  }

  private QuestionPlay afterLeaving(QuestionPlay play) {
    return switch (play) {
      case Verdict verdict -> new Verdict(comingAfterLeaving(verdict.next()), verdict.until());
      case Intro intro -> new Intro(movedUp(intro.front()), intro.until());
      case Buzzing buzzing ->
          new Buzzing(movedUp(buzzing.front()), buzzing.faceoff(), buzzing.timeLimit());
      case FaceoffAnswer answer -> answer.withFront(movedUp(answer.front()));
      case TeamTurn turn -> turn.withFront(movedUp(turn.front()));
      case Stealing stealing -> stealing.withFront(movedUp(stealing.front()));
      case Reveal reveal -> reveal.withFront(movedUp(reveal.front()));
      case Done done -> done;
    };
  }

  private QuestionPlay comingAfterLeaving(QuestionPlay next) {
    return switch (afterLeaving(next)) {
      case TeamTurn turn when turn.actor().equals(left) -> turn.withActor(successor());
      case FaceoffAnswer answer when answer.actor().equals(left) -> answer.withActor(successor());
      case Stealing stealing when stealing.submitter().equals(left) ->
          stealing.withSubmitter(successor());
      case QuestionPlay unchanged -> unchanged;
    };
  }

  private Map<Team, Nickname> movedUp(Map<Team, Nickname> front) {
    Map<Team, Nickname> moved = new HashMap<>();
    front.forEach((team, inFront) -> {
      Nickname nowInFront = inFront.equals(left) ? successor() : inFront;
      if (!withoutPlayer.removed().contains(nowInFront)) {
        moved.put(team, nowInFront);
      }
    });
    return Map.copyOf(moved);
  }

  private Nickname successor() {
    return withoutPlayer.nextInTeamAfter(left);
  }
}

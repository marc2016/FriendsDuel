package de.friendsduel.round.surveyboard;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(QuestionPlay.Intro.class),
  @JsonSubTypes.Type(QuestionPlay.Buzzing.class),
  @JsonSubTypes.Type(QuestionPlay.FaceoffAnswer.class),
  @JsonSubTypes.Type(QuestionPlay.Verdict.class),
  @JsonSubTypes.Type(QuestionPlay.TeamTurn.class),
  @JsonSubTypes.Type(QuestionPlay.Done.class)
})
sealed interface QuestionPlay {

  @JsonTypeName("intro")
  record Intro(Map<Team, Nickname> front, Instant until) implements QuestionPlay {}

  @JsonTypeName("buzzing")
  record Buzzing(Map<Team, Nickname> front, Faceoff faceoff, TimeLimit timeLimit)
      implements QuestionPlay {}

  @JsonTypeName("faceoffAnswer")
  record FaceoffAnswer(
      Map<Team, Nickname> front,
      Faceoff faceoff,
      @Nullable FaceoffTry firstTry,
      Nickname actor,
      List<Integer> revealed,
      TimeLimit timeLimit)
      implements QuestionPlay {}

  record Faceoff(int attempt, @Nullable Team firstBuzzTeam) {}

  record FaceoffTry(Team team, @Nullable Integer position) {

    static FaceoffTry missedBy(Team team) {
      return new FaceoffTry(team, null);
    }

    boolean missed() {
      return position == null;
    }

    boolean foundTopAnswer() {
      return position != null && position == 1;
    }

    boolean beats(FaceoffTry earlier) {
      return position != null && (earlier.position == null || position < earlier.position);
    }
  }

  @JsonTypeName("verdict")
  record Verdict(QuestionPlay next, Instant until) implements QuestionPlay {}

  @JsonTypeName("teamTurn")
  record TeamTurn(
      Map<Team, Nickname> front,
      Team controlTeam,
      Nickname actor,
      List<Integer> revealed,
      int strikes,
      TimeLimit timeLimit)
      implements QuestionPlay {}

  @JsonTypeName("done")
  record Done() implements QuestionPlay {}
}

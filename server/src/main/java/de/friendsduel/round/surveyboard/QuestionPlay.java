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
import java.util.Optional;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(QuestionPlay.Intro.class),
  @JsonSubTypes.Type(QuestionPlay.Buzzing.class),
  @JsonSubTypes.Type(QuestionPlay.FaceoffAnswer.class),
  @JsonSubTypes.Type(QuestionPlay.Verdict.class),
  @JsonSubTypes.Type(QuestionPlay.TeamTurn.class),
  @JsonSubTypes.Type(QuestionPlay.Stealing.class),
  @JsonSubTypes.Type(QuestionPlay.Reveal.class),
  @JsonSubTypes.Type(QuestionPlay.Done.class)
})
sealed interface QuestionPlay {

  SurveyBoardPhase phase();

  default QuestionPlay shown() {
    return this;
  }

  default Map<Team, Nickname> front() {
    return Map.of();
  }

  default List<Integer> revealed() {
    return List.of();
  }

  default List<Integer> uncovered() {
    return List.of();
  }

  default Optional<Nickname> actorAtTurn() {
    return Optional.empty();
  }

  default int strikes() {
    return 0;
  }

  default @Nullable Team controlTeam() {
    return null;
  }

  default @Nullable Team stealingTeam() {
    return null;
  }

  default @Nullable Team potWinner() {
    return null;
  }

  default List<Suggestion> suggestions() {
    return List.of();
  }

  default @Nullable Integer rankToBeat() {
    return null;
  }

  default Optional<TimeLimit> runningTimeLimit() {
    return Optional.empty();
  }

  default Optional<Instant> wakeUpAt() {
    return Optional.empty();
  }

  @JsonTypeName("intro")
  record Intro(Map<Team, Nickname> front, Instant until) implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.INTRO;
    }

    @Override
    public Optional<Instant> wakeUpAt() {
      return Optional.of(until);
    }
  }

  @JsonTypeName("buzzing")
  record Buzzing(Map<Team, Nickname> front, @Nullable Faceoff faceoff, TimeLimit timeLimit)
      implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.BUZZING;
    }

    @Override
    public Optional<TimeLimit> runningTimeLimit() {
      return Optional.of(timeLimit);
    }
  }

  @JsonTypeName("faceoffAnswer")
  record FaceoffAnswer(
      Map<Team, Nickname> front,
      Faceoff faceoff,
      @Nullable FaceoffTry firstTry,
      Nickname actor,
      List<Integer> revealed,
      TimeLimit timeLimit)
      implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.FACEOFF_ANSWER;
    }

    FaceoffAnswer withFront(Map<Team, Nickname> movedUp) {
      return new FaceoffAnswer(movedUp, faceoff, firstTry, actor, revealed, timeLimit);
    }

    FaceoffAnswer withActor(Nickname next) {
      return new FaceoffAnswer(front, faceoff, firstTry, next, revealed, timeLimit);
    }

    @Override
    public Optional<Nickname> actorAtTurn() {
      return Optional.of(actor);
    }

    @Override
    public @Nullable Integer rankToBeat() {
      return firstTry == null ? null : firstTry.position();
    }

    @Override
    public Optional<TimeLimit> runningTimeLimit() {
      return Optional.of(timeLimit);
    }
  }

  record Faceoff(int attempt, Team firstBuzzTeam) {}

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
  record Verdict(QuestionPlay next, Instant until) implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.VERDICT;
    }

    @Override
    public QuestionPlay shown() {
      return next;
    }

    @Override
    public Optional<Instant> wakeUpAt() {
      return Optional.of(until);
    }
  }

  @JsonTypeName("teamTurn")
  record TeamTurn(
      Map<Team, Nickname> front,
      Team controlTeam,
      Nickname actor,
      List<Integer> revealed,
      int strikes,
      TimeLimit timeLimit)
      implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.TEAM_TURN;
    }

    TeamTurn withFront(Map<Team, Nickname> movedUp) {
      return new TeamTurn(movedUp, controlTeam, actor, revealed, strikes, timeLimit);
    }

    TeamTurn withActor(Nickname next) {
      return new TeamTurn(front, controlTeam, next, revealed, strikes, timeLimit);
    }

    @Override
    public Optional<Nickname> actorAtTurn() {
      return Optional.of(actor);
    }

    @Override
    public Optional<TimeLimit> runningTimeLimit() {
      return Optional.of(timeLimit);
    }
  }

  @JsonTypeName("stealing")
  record Stealing(
      Map<Team, Nickname> front,
      Team controlTeam,
      Team stealingTeam,
      Nickname submitter,
      List<Integer> revealed,
      int strikes,
      List<Suggestion> suggestions,
      TimeLimit timeLimit)
      implements QuestionPlay {

    private static final int MAX_SUGGESTIONS = 50;

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.STEALING;
    }

    Stealing withFront(Map<Team, Nickname> movedUp) {
      return new Stealing(
          movedUp, controlTeam, stealingTeam, submitter, revealed, strikes, suggestions, timeLimit);
    }

    Stealing withSubmitter(Nickname next) {
      return new Stealing(
          front, controlTeam, stealingTeam, next, revealed, strikes, suggestions, timeLimit);
    }

    Stealing withSuggestion(Suggestion suggestion) {
      return new Stealing(
          front,
          controlTeam,
          stealingTeam,
          submitter,
          revealed,
          strikes,
          Stream.concat(suggestions.stream(), Stream.of(suggestion))
              .skip(Math.max(0, suggestions.size() + 1 - MAX_SUGGESTIONS))
              .toList(),
          timeLimit);
    }

    @Override
    public Optional<Nickname> actorAtTurn() {
      return Optional.of(submitter);
    }

    @Override
    public Optional<TimeLimit> runningTimeLimit() {
      return Optional.of(timeLimit);
    }
  }

  record Suggestion(Nickname player, String text) {}

  @JsonTypeName("reveal")
  record Reveal(
      Map<Team, Nickname> front,
      Team controlTeam,
      @Nullable Team potWinner,
      int strikes,
      List<Integer> revealed,
      List<Integer> uncovered,
      Instant until)
      implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.REVEAL;
    }

    Reveal withFront(Map<Team, Nickname> movedUp) {
      return new Reveal(movedUp, controlTeam, potWinner, strikes, revealed, uncovered, until);
    }

    @Override
    public Optional<Instant> wakeUpAt() {
      return Optional.of(until);
    }
  }

  @JsonTypeName("done")
  record Done() implements QuestionPlay {

    @Override
    public SurveyBoardPhase phase() {
      return SurveyBoardPhase.DONE;
    }
  }
}

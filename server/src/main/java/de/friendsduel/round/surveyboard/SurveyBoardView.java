package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

public record SurveyBoardView(
    SurveyBoardPhase phase,
    int questionNumber,
    int questionCount,
    @Nullable String question,
    List<SurveyBoardSlot> slots,
    Map<Team, String> front,
    @Nullable String actor,
    int pot,
    int strikes,
    @Nullable Team controlTeam,
    @Nullable SurveyBoardResult lastResult,
    @Nullable Integer rankToBeat,
    Map<Team, Integer> roundPoints) {

  public record SurveyBoardSlot(
      int position,
      boolean revealed,
      boolean scored,
      @Nullable String text,
      @Nullable Integer points) {

    static SurveyBoardSlot hidden(int position) {
      return new SurveyBoardSlot(position, false, false, null, null);
    }
  }

  public record SurveyBoardResult(
      String player,
      @Nullable String input,
      SurveyBoardOutcome outcome,
      @Nullable Integer position,
      @Nullable String text,
      @Nullable Integer points) {}

  static SurveyBoardView of(SurveyBoard round) {
    if (round.questions().isEmpty()) {
      return new SurveyBoardView(
          SurveyBoardPhase.DONE,
          0,
          0,
          null,
          List.of(),
          Map.of(),
          null,
          0,
          0,
          null,
          null,
          null,
          Map.of());
    }
    BoardQuestion question = round.currentQuestion();
    QuestionPlay shown = round.play().shown();
    List<SurveyBoardSlot> slots =
        IntStream.rangeClosed(1, question.answers().size())
            .mapToObj(position -> slot(question, position, shown))
            .toList();
    return new SurveyBoardView(
        round.play().phase(),
        round.questionIndex() + 1,
        round.questions().size(),
        question.question(),
        slots,
        shown.front().entrySet().stream()
            .collect(Collectors.toMap(Map.Entry::getKey, entry -> entry.getValue().value())),
        shown.actorAtTurn().map(Nickname::value).orElse(null),
        slots.stream()
            .filter(SurveyBoardSlot::scored)
            .map(SurveyBoardSlot::points)
            .filter(Objects::nonNull)
            .mapToInt(p -> p)
            .sum(),
        shown.strikes(),
        shown.controlTeam(),
        round.lastResult() == null ? null : result(question, round.lastResult()),
        shown.rankToBeat(),
        Arrays.stream(Team.values())
            .collect(
                Collectors.toMap(team -> team, team -> round.roundPoints().getOrDefault(team, 0))));
  }

  private static SurveyBoardSlot slot(BoardQuestion question, int position, QuestionPlay shown) {
    boolean scored = shown.revealed().contains(position);
    if (!scored && !shown.uncovered().contains(position)) {
      return SurveyBoardSlot.hidden(position);
    }
    var answer = question.answers().get(position - 1);
    return new SurveyBoardSlot(position, true, scored, answer.text(), answer.points());
  }

  private static SurveyBoardResult result(BoardQuestion question, SurveyBoard.Result result) {
    var answer =
        result.outcome() == SurveyBoardOutcome.HIT
            ? question.answers().get(result.position() - 1)
            : null;
    return new SurveyBoardResult(
        result.player().value(),
        result.input(),
        result.outcome(),
        result.position(),
        answer == null ? null : answer.text(),
        answer == null ? null : answer.points());
  }
}

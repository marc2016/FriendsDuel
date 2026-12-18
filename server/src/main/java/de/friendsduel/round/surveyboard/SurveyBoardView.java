package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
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
    @Nullable Team stealingTeam,
    @Nullable Team potWinner,
    @Nullable SurveyBoardResult lastResult,
    @Nullable Integer rankToBeat,
    Map<Team, Integer> roundPoints,
    List<SurveyBoardSuggestion> suggestions,
    @Nullable SurveyBoardCorrection correction) {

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

  public record SurveyBoardSuggestion(String player, String text) {}

  public record SurveyBoardCorrection(String player, String input, List<Integer> hiddenPositions) {}

  public record SurveyBoardResult(
      String player,
      @Nullable String input,
      SurveyBoardOutcome outcome,
      @Nullable Integer position,
      @Nullable String text,
      @Nullable Integer points) {}

  static SurveyBoardView of(SurveyBoard round, Viewer viewer) {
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
          null,
          null,
          Map.of(),
          List.of(),
          null);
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
        question.potOf(shown.revealed()),
        shown.strikes(),
        shown.controlTeam(),
        shown.stealingTeam(),
        shown.potWinner(),
        round.lastResult() == null ? null : result(question, round.lastResult()),
        shown.rankToBeat(),
        Arrays.stream(Team.values())
            .collect(
                Collectors.toMap(team -> team, team -> round.roundPoints().getOrDefault(team, 0))),
        suggestionsFor(viewer, shown),
        round.correction() == null ? null : correction(round, round.correction()));
  }

  private static List<SurveyBoardSuggestion> suggestionsFor(Viewer viewer, QuestionPlay shown) {
    if (!(viewer instanceof Viewer.Player player) || player.team() != shown.stealingTeam()) {
      return List.of();
    }
    return shown.suggestions().stream()
        .map(
            suggestion -> new SurveyBoardSuggestion(suggestion.player().value(), suggestion.text()))
        .toList();
  }

  private static SurveyBoardCorrection correction(SurveyBoard round, Correction correction) {
    return new SurveyBoardCorrection(
        correction.player().value(), correction.input(), round.hiddenAtCorrection());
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
                || result.outcome() == SurveyBoardOutcome.ACCEPTED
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

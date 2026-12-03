package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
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
    @Nullable Integer rankToBeat) {

  public record SurveyBoardSlot(
      int position, boolean revealed, @Nullable String text, @Nullable Integer points) {

    static SurveyBoardSlot hidden(int position) {
      return new SurveyBoardSlot(position, false, null, null);
    }
  }

  public record SurveyBoardResult(
      String player,
      @Nullable String input,
      SurveyBoardOutcome outcome,
      @Nullable Integer position,
      @Nullable String text,
      @Nullable Integer points) {}
}

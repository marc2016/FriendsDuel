package de.friendsduel.round.estimationduel;

import de.friendsduel.estimation.EstimationQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.SuspenseView;
import de.friendsduel.round.SuspenseView.UncoveredAnswer;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.estimationduel.EstimationPhase.Revealing;
import de.friendsduel.round.estimationduel.EstimationPhase.Suspense;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Before a question is revealed it holds neither the right number nor any
 * estimate but the viewer's own.
 */
public record EstimationDuelView(
    int questionNumber,
    int questionCount,
    @Nullable String question,
    @Nullable String unit,
    List<EstimationDuelPlayer> players,
    List<String> estimated,
    @Nullable Long ownEstimate,
    Map<Team, Integer> roundPoints,
    @Nullable SuspenseView suspense,
    @Nullable EstimationDuelReveal reveal) {

  public record EstimationDuelPlayer(String nickname, Team team) {}

  public record EstimationDuelReveal(
      long answer,
      String source,
      String asOf,
      List<EstimationDuelEstimate> estimates,
      List<Team> winners,
      Map<Team, Integer> points) {}

  public record EstimationDuelEstimate(
      String nickname,
      Team team,
      long value,
      long distance,
      @Nullable Long percent,
      boolean closest,
      boolean bullseye) {}

  static EstimationDuelView of(EstimationDuel round, Viewer viewer) {
    boolean withoutQuestions = round.questions().isEmpty();
    @Nullable EstimationQuestion question = withoutQuestions ? null : round.question();
    return new EstimationDuelView(
        withoutQuestions ? 0 : round.current() + 1,
        round.questions().size(),
        question == null ? null : question.question(),
        question == null ? null : question.unit(),
        playersOf(round),
        round.estimates().stream().map(estimate -> estimate.player().value()).toList(),
        ownEstimateOf(round, viewer),
        round.roundPoints(),
        round.phase() instanceof Suspense suspense ? suspenseOf(round, suspense) : null,
        round.phase() instanceof Revealing revealing && question != null
            ? revealOf(question, revealing)
            : null);
  }

  private static List<EstimationDuelPlayer> playersOf(EstimationDuel round) {
    return Arrays.stream(Team.values())
        .flatMap(team ->
            round.participants().getOrDefault(team, List.of()).stream()
                .map(player -> new EstimationDuelPlayer(player.value(), team)))
        .toList();
  }

  private static @Nullable Long ownEstimateOf(EstimationDuel round, Viewer viewer) {
    return viewer instanceof Viewer.Player player
        ? round.estimateOf(player.nickname()).map(PlayerEstimate::value).orElse(null)
        : null;
  }

  private static SuspenseView suspenseOf(EstimationDuel round, Suspense suspense) {
    Map<Nickname, Team> teamOf = round.teamOfEachPlayer();
    return SuspenseView.of(
        suspense.timeLimit(),
        round.estimates().stream()
            .map(estimate ->
                new UncoveredAnswer(
                    estimate.player().value(),
                    teamOf.get(estimate.player()),
                    Long.toString(estimate.value())))
            .toList());
  }

  private static EstimationDuelReveal revealOf(EstimationQuestion question, Revealing revealing) {
    QuestionResult result = revealing.result();
    return new EstimationDuelReveal(
        question.answer(),
        question.source(),
        question.asOf(),
        result.estimates().stream()
            .map(estimate ->
                new EstimationDuelEstimate(
                    estimate.player().value(),
                    estimate.team(),
                    estimate.value(),
                    estimate.distance(),
                    estimate.percent(),
                    estimate.closest(),
                    estimate.bullseye()))
            .toList(),
        result.winners(),
        result.points());
  }
}

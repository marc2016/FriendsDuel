package de.friendsduel.round.reactionround;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.reactionround.ReactionPhase.Over;
import de.friendsduel.round.reactionround.ReactionPhase.Showing;
import de.friendsduel.round.reactionround.ReactionPhase.Waiting;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Before a heat is scored it tells nobody whether anyone else has pressed;
 * the moment of the signal comes from the platform, not from this view.
 *
 * @param phase {@code waiting}, {@code showing} or {@code over}
 * @param ownPress the viewer's own reported press in this heat, negative before the signal
 */
public record ReactionRoundView(
    int heatNumber,
    int heatCount,
    String phase,
    List<ReactionRoundPlayer> players,
    @Nullable Integer ownPress,
    Map<Team, Integer> roundPoints,
    @Nullable ReactionRoundResult result) {

  public record ReactionRoundPlayer(String nickname, Team team) {}

  public record ReactionRoundResult(
      List<ReactionRoundRanked> ranking, List<Team> winners, Map<Team, Integer> points) {}

  /**
   * @param millis the reaction time, only with the outcome {@code TIME}
   */
  public record ReactionRoundRanked(
      String nickname,
      Team team,
      ReactionOutcome outcome,
      @Nullable Integer millis,
      boolean winner) {}

  static ReactionRoundView of(ReactionRound round, Viewer viewer) {
    return new ReactionRoundView(
        Math.min(round.heat() + 1, round.settings().heats()),
        round.settings().heats(),
        switch (round.phase()) {
          case Waiting waiting -> "waiting";
          case Showing showing -> "showing";
          case Over over -> "over";
        },
        round.players().entrySet().stream()
            .map(player -> new ReactionRoundPlayer(player.getKey().value(), player.getValue()))
            .toList(),
        viewer instanceof Viewer.Player player
            ? round.pressOf(player.nickname()).map(Press::durationMillis).orElse(null)
            : null,
        round.roundPoints(),
        round.phase() instanceof Showing showing ? resultOf(showing.result()) : null);
  }

  private static ReactionRoundResult resultOf(HeatResult result) {
    return new ReactionRoundResult(
        result.ranking().stream()
            .map(ranked ->
                new ReactionRoundRanked(
                    ranked.player().value(),
                    ranked.team(),
                    ranked.outcome(),
                    ranked.millis(),
                    ranked.winner()))
            .toList(),
        result.winners(),
        result.points());
  }
}

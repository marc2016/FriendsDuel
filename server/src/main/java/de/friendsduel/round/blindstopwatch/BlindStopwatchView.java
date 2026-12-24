package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Over;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Running;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Showing;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Before a heat is revealed it tells nobody whether anyone has stopped,
 * the viewer only that they have themselves; the start comes from the platform's {@code signalAt}.
 *
 * @param phase {@code running}, {@code showing} or {@code over}
 * @param target the target of the running heat in seconds
 * @param stopped whether the viewer has stopped in this heat, without the time
 */
public record BlindStopwatchView(
    int roundNumber,
    int roundCount,
    String phase,
    int target,
    List<StopwatchPlayer> players,
    boolean stopped,
    Map<Team, Integer> roundPoints,
    @Nullable StopwatchResult result) {

  public record StopwatchPlayer(String nickname, Team team) {}

  public record StopwatchResult(
      int target, List<StopwatchRanked> ranking, List<Team> winners, Map<Team, Integer> points) {}

  /**
   * @param hundredths the stopped time in hundredths of a second, {@code null} for no stop
   * @param deviation the time minus the target in hundredths, {@code null} for no stop
   */
  public record StopwatchRanked(
      String nickname,
      Team team,
      @Nullable Integer hundredths,
      @Nullable Integer deviation,
      boolean best) {}

  static BlindStopwatchView of(BlindStopwatch round, Viewer viewer) {
    return new BlindStopwatchView(
        Math.min(round.heat() + 1, round.settings().rounds()),
        round.settings().rounds(),
        switch (round.phase()) {
          case Running running -> "running";
          case Showing showing -> "showing";
          case Over over -> "over";
        },
        round.target(),
        round.players().entrySet().stream()
            .map(player -> new StopwatchPlayer(player.getKey().value(), player.getValue()))
            .toList(),
        round.phase() instanceof Running
            && viewer instanceof Viewer.Player player
            && round.stopOf(player.nickname()).isPresent(),
        round.roundPoints(),
        round.phase() instanceof Showing showing ? resultOf(showing.result()) : null);
  }

  private static StopwatchResult resultOf(HeatResult result) {
    return new StopwatchResult(
        result.target(),
        result.ranking().stream()
            .map(ranked ->
                new StopwatchRanked(
                    ranked.player().value(),
                    ranked.team(),
                    ranked.hundredths(),
                    ranked.deviation(),
                    ranked.best()))
            .toList(),
        result.winners(),
        result.points());
  }
}

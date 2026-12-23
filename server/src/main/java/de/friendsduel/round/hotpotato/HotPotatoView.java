package de.friendsduel.round.hotpotato;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Holding;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Over;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Popped;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * What everyone sees of the hot potato. Nothing is hidden but when the potato pops: the view holds
 * no point in time and no duration.
 *
 * @param phase {@code holding}, {@code popped} or {@code over}
 * @param players every player of the round, red first, in a fixed order; a throw names its target
 *     by its place in this list
 * @param holder who holds the potato, empty once it popped
 * @param redPops passes that popped at a red player
 * @param bluePops passes that popped at a blue player
 * @param lastPop the pass that just popped, while its result is shown
 * @param me the viewer's own nickname, empty on a main screen
 */
public record HotPotatoView(
    String phase,
    int pass,
    int passes,
    List<HotPotatoPlayer> players,
    @Nullable String holder,
    int taps,
    int tapsNeeded,
    int redPops,
    int bluePops,
    @Nullable HotPotatoPop lastPop,
    int points,
    @Nullable String me) {

  public record HotPotatoPlayer(String nickname, Team team, boolean removed) {}

  /**
   * @param team the holder's team
   * @param points the points for the other team
   */
  public record HotPotatoPop(String holder, Team team, int points) {}

  static HotPotatoView of(HotPotato state, Viewer viewer) {
    HotPotatoPhase phase = state.phase();
    return new HotPotatoView(
        switch (phase) {
          case Holding holding -> "holding";
          case Popped popped -> "popped";
          case Over over -> "over";
        },
        state.pass(),
        state.settings().passes(),
        state.everyone().stream()
            .map(player ->
                new HotPotatoPlayer(
                    player.value(),
                    state.teamOf(player).orElseThrow(),
                    state.removed().contains(player)))
            .toList(),
        phase instanceof Holding holding ? holding.holder().value() : null,
        phase instanceof Holding holding ? holding.taps() : 0,
        HotPotatoRules.TAPS_NEEDED,
        state.popsAgainst(Team.RED),
        state.popsAgainst(Team.BLUE),
        phase instanceof Popped popped
            ? new HotPotatoPop(popped.holder().value(), popped.team(), state.settings().points())
            : null,
        state.settings().points(),
        viewer instanceof Viewer.Player player ? player.nickname().value() : null);
  }
}

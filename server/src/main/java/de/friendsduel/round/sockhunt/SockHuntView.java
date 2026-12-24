package de.friendsduel.round.sockhunt;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.sockhunt.SockHuntPhase.Over;
import de.friendsduel.round.sockhunt.SockHuntPhase.Playing;
import de.friendsduel.round.sockhunt.SockHuntPhase.Ready;
import de.friendsduel.round.sockhunt.SockHuntPhase.Result;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Between two views everything comes as {@link SockHuntEffect}s; when the
 * hunt begins, the platform's {@code signalAt} tells.
 *
 * @param phase {@code ready}, {@code playing}, {@code result} or {@code over}
 * @param me the viewer's nickname, only for a player of the round
 * @param pegs the viewer's pegs, for others 0
 * @param readyAt when they are reloaded, in milliseconds since the hunt began
 * @param roundPoints what the hunt brings each team, once it is over
 */
public record SockHuntView(
    String phase,
    @Nullable String me,
    int pegs,
    int readyAt,
    List<Sock> socks,
    List<SockCatch> caught,
    List<SeenHunter> hunters,
    int catAwakeUntil,
    @Nullable Map<Team, Integer> roundPoints) {

  /**
   * @param colour the number of the own colour
   */
  public record SeenHunter(
      String nickname, Team team, int colour, int x, int y, int points, int socks, int pairs) {}

  static SockHuntView of(SockHunt round, Viewer viewer) {
    Hunter me =
        viewer instanceof Viewer.Player player
            ? round.hunter(player.nickname()).orElse(null)
            : null;
    boolean finished = round.phase() instanceof Result || round.phase() instanceof Over;
    return new SockHuntView(
        switch (round.phase()) {
          case Ready ready -> "ready";
          case Playing playing -> "playing";
          case Result result -> "result";
          case Over over -> "over";
        },
        me == null ? null : me.player().value(),
        me == null ? 0 : me.pegs(),
        me == null ? 0 : me.readyAt(),
        round.socks(),
        round.caught(),
        round.hunters().stream()
            .map(hunter ->
                new SeenHunter(
                    hunter.player().value(),
                    hunter.team(),
                    hunter.colour(),
                    hunter.x(),
                    hunter.y(),
                    hunter.points(),
                    hunter.socks(),
                    hunter.pairs()))
            .toList(),
        round.catAwakeUntil(),
        finished ? round.roundPoints() : null);
  }
}

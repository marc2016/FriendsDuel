package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Over;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Playing;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Ready;
import de.friendsduel.round.snowballfight.SnowballFightPhase.Result;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Between two views everything comes as {@link SnowballFightEffect}s; when
 * the fight begins, the platform's {@code signalAt} tells.
 *
 * @param phase {@code ready}, {@code playing}, {@code result} or {@code over}
 * @param me the viewer's nickname, only for a player of the round
 * @param left the team on the left side
 * @param roundPoints what the fight brings each team, once it is over
 */
public record SnowballFightView(
    String phase,
    @Nullable String me,
    Team left,
    List<SeenThrower> throwers,
    List<Snowball> flying,
    List<SnowWall> walls,
    List<GiantBalloon> balloons,
    @Nullable Map<Team, Integer> roundPoints) {

  static SnowballFightView of(SnowballFight round, Viewer viewer) {
    boolean finished = round.phase() instanceof Result || round.phase() instanceof Over;
    return new SnowballFightView(
        switch (round.phase()) {
          case Ready ready -> "ready";
          case Playing playing -> "playing";
          case Result result -> "result";
          case Over over -> "over";
        },
        viewer instanceof Viewer.Player player
            ? round
                .thrower(player.nickname())
                .map(Thrower::player)
                .map(Nickname::value)
                .orElse(null)
            : null,
        round.left(),
        round.throwers().stream().map(SeenThrower::of).toList(),
        round.flying(),
        round.walls(),
        round.balloons(),
        finished ? round.roundPoints() : null);
  }
}

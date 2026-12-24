package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Over;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Playing;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Ready;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Result;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Between two views the pictures come as {@link AlienAlarmEffect}s.
 *
 * @param phase {@code ready}, {@code playing}, {@code result} or {@code over}
 * @param half 1 or 2
 * @param defenders the team on the station
 * @param me the viewer's nickname, only for a player of the round
 * @param sides which part of the edge belongs to whom
 * @param results the halves that are over
 */
public record AlienAlarmView(
    String phase,
    int half,
    Team defenders,
    @Nullable String me,
    List<Side> sides,
    AlarmPicture picture,
    List<StationResult> results) {

  public record Side(String nickname, int colour, Section section) {}

  static AlienAlarmView of(AlienAlarm round, Viewer viewer) {
    return new AlienAlarmView(
        switch (round.phase()) {
          case Ready ready -> "ready";
          case Playing playing -> "playing";
          case Result result -> "result";
          case Over over -> "over";
        },
        round.half(),
        round.defenders(),
        viewer instanceof Viewer.Player player && round.takesPart(player.nickname())
            ? player.nickname().value()
            : null,
        round.attacking().stream()
            .map(attacker ->
                new Side(
                    attacker.player().value(),
                    attacker.colour(),
                    round.sectionOf(attacker.player())))
            .toList(),
        AlarmPicture.of(round, List.of()),
        round.results());
  }
}

package de.friendsduel.round.pixelrace;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.pixelrace.PixelRacePhase.Over;
import de.friendsduel.round.pixelrace.PixelRacePhase.Racing;
import de.friendsduel.round.pixelrace.PixelRacePhase.Ready;
import de.friendsduel.round.pixelrace.PixelRacePhase.Result;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Between two views the pictures come as {@link PixelRaceEffect}s.
 *
 * @param phase {@code ready}, {@code racing}, {@code result} or {@code over}
 * @param me the viewer's nickname, only for a player of the round
 * @param points what each team gets, once the race is decided
 */
public record PixelRaceView(
    String phase,
    int laps,
    TrackId track,
    @Nullable String me,
    List<Driver> drivers,
    RacePicture picture,
    Map<Team, Integer> points) {

  /**
   * @param number the number of the car and its colour
   */
  public record Driver(int number, String nickname, Team team) {}

  static PixelRaceView of(PixelRace race, Viewer viewer) {
    boolean decided = race.phase() instanceof Result || race.phase() instanceof Over;
    return new PixelRaceView(
        switch (race.phase()) {
          case Ready ready -> "ready";
          case Racing racing -> "racing";
          case Result result -> "result";
          case Over over -> "over";
        },
        race.settings().laps(),
        race.track(),
        viewer instanceof Viewer.Player player && race.racer(player.nickname()).isPresent()
            ? player.nickname().value()
            : null,
        race.racers().stream()
            .map(racer -> new Driver(racer.number(), racer.player().value(), racer.team()))
            .toList(),
        RacePicture.of(race),
        decided ? race.points() : Map.of());
  }
}

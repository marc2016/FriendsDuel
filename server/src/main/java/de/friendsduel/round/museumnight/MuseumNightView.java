package de.friendsduel.round.museumnight;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.museumnight.MuseumNightPhase.Over;
import de.friendsduel.round.museumnight.MuseumNightPhase.Playing;
import de.friendsduel.round.museumnight.MuseumNightPhase.Ready;
import de.friendsduel.round.museumnight.MuseumNightPhase.Result;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Between two views the movements come as {@link MuseumNightEffect}s.
 *
 * @param phase {@code ready}, {@code playing}, {@code result} or {@code over}
 * @param half 1 or 2
 * @param sneakers the team that sneaks
 * @param me the viewer's nickname, only for a player of the round
 * @param role what the viewer does in this half
 * @param operators who sits at the cameras; without anybody they swing on their own
 * @param time the moment of the figures, in milliseconds on the time line of the round
 * @param figures the figures the viewer may see
 * @param places where a picture hung when the half began
 * @param empty the places of which the viewer knows that the picture is gone
 * @param out how many pictures were brought out
 * @param powerCut whether the sneakers have already cut the power in this half
 * @param dark whether the cameras are without power now
 * @param results the halves that are over
 */
public record MuseumNightView(
    String phase,
    int half,
    Team sneakers,
    @Nullable String me,
    @Nullable MuseumRole role,
    List<String> operators,
    long time,
    List<MuseumFigure> figures,
    List<MuseumCamera> cameras,
    List<Integer> places,
    List<Integer> empty,
    int out,
    boolean powerCut,
    boolean dark,
    List<MuseumResult> results) {

  static MuseumNightView of(MuseumNight round, Viewer viewer) {
    boolean ofTheSneakers =
        viewer instanceof Viewer.Player player && player.team() == round.sneakers();
    boolean revealed = round.phase() instanceof Result || round.phase() instanceof Over;
    boolean knowsAll = ofTheSneakers || revealed;
    Nickname me =
        viewer instanceof Viewer.Player player && round.takesPart(player.nickname())
            ? player.nickname()
            : null;
    return new MuseumNightView(
        switch (round.phase()) {
          case Ready ready -> "ready";
          case Playing playing -> "playing";
          case Result result -> "result";
          case Over over -> "over";
        },
        round.half(),
        round.sneakers(),
        me == null ? null : me.value(),
        me == null ? null : roleOf(round, me),
        round.operators().stream().map(operator -> operator.player().value()).toList(),
        round.now().toEpochMilli(),
        knowsAll ? Sight.allFigures(round) : Sight.publicFigures(round),
        Sight.cameras(round),
        Sight.allPlaces(round),
        knowsAll ? Sight.emptyPlaces(round) : Sight.knownEmptyPlaces(round),
        round.broughtOut(),
        round.powerCut(),
        !round.hasPower(),
        round.results());
  }

  private static @Nullable MuseumRole roleOf(MuseumNight round, Nickname player) {
    if (round.operatorOf(player).isPresent()) {
      return MuseumRole.CAMERA;
    }
    return round
        .figureOf(player)
        .map(figure -> figure.guards() ? MuseumRole.GUARD : MuseumRole.SNEAKER)
        .orElse(null);
  }
}

package de.friendsduel.round.hideandseek;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Hiding;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Over;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Reveal;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Seeking;
import de.friendsduel.round.walking.WorldEdge;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Between two views the movements come as {@link HideAndSeekEffect}s.
 *
 * @param phase {@code hiding}, {@code seeking}, {@code reveal} or {@code over}
 * @param half 1 or 2
 * @param me the viewer's nickname, only for a player of the round
 * @param ofTheHiders whether the viewer belongs to the team that hides
 * @param hidden how many hid in this half
 * @param edge the closed part of the world
 * @param time the moment of the places, in milliseconds on the time line of the round
 * @param figures the figures the viewer may see
 * @param things for the seekers and the TV: all real things while the others hide, then only the
 *     things and costumes in the light; for the hiders always all real things
 * @param shown the number of the hiding place the camera shows in the reveal
 * @param results the halves that are over
 */
public record HideAndSeekView(
    String phase,
    int half,
    Team hiders,
    @Nullable String me,
    boolean ofTheHiders,
    int hidden,
    int found,
    WorldEdge edge,
    long time,
    List<HideAndSeekFigure> figures,
    List<Thing> things,
    int shown,
    List<HalfResult> results) {

  static HideAndSeekView of(HideAndSeek round, Viewer viewer) {
    boolean ofTheHiders = viewer instanceof Viewer.Player player && player.team() == round.hiders();
    List<HideAndSeekFigure> figures =
        switch (round.phase()) {
          case Hiding hiding -> ofTheHiders ? Sight.hiddenFigures(round) : List.of();
          case Seeking seeking ->
              ofTheHiders ? Sight.allFigures(round) : Sight.publicFigures(round);
          case Reveal reveal -> Sight.allFigures(round);
          case Over over -> Sight.allFigures(round);
        };
    List<Thing> things =
        round.phase() instanceof Seeking && !ofTheHiders
            ? Sight.publicThings(round)
            : round.things();
    return new HideAndSeekView(
        switch (round.phase()) {
          case Hiding hiding -> "hiding";
          case Seeking seeking -> "seeking";
          case Reveal reveal -> "reveal";
          case Over over -> "over";
        },
        round.half(),
        round.hiders(),
        viewer instanceof Viewer.Player player && round.takesPart(player.nickname())
            ? player.nickname().value()
            : null,
        ofTheHiders,
        round.hidden().size(),
        round.found(),
        round.edge(),
        round.now().toEpochMilli(),
        figures,
        things,
        round.phase() instanceof Reveal reveal ? reveal.shown() : 0,
        round.results());
  }
}

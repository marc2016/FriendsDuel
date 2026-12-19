package de.friendsduel.round.coloursequence;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Between;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Over;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Repeating;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Result;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Watching;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a device sees of the colour sequence. The sequence itself is in no view: while the pass is
 * played only the lit field, while repeating only the viewer's own counted taps.
 *
 * @param phase {@code watching}, {@code repeating}, {@code between}, {@code result} or {@code over}
 * @param step while watching: 0 for "Gut zusehen", else the place of the lit or last lit field
 * @param lit while watching: the field lit now
 * @param myTaps while repeating: the viewer's own counted taps, for a player only
 * @param me the viewer's own nickname, empty on a main screen
 * @param winners from the result on
 */
public record ColourSequenceView(
    String phase,
    int length,
    int step,
    @Nullable Pad lit,
    boolean showOnPhones,
    List<ColourSequencePlayer> players,
    List<Pad> myTaps,
    @Nullable String me,
    List<Team> winners) {

  /**
   * @param taps counted taps in the current pass
   * @param outAt the length of the pass the player went out in
   */
  public record ColourSequencePlayer(
      String nickname,
      Team team,
      int taps,
      boolean done,
      @Nullable Integer outAt,
      boolean removed) {}

  static ColourSequenceView of(ColourSequence state, Viewer viewer) {
    ColourSequencePhase phase = state.phase();
    String me = viewer instanceof Viewer.Player player ? player.nickname().value() : null;
    PlayerRun own = me == null ? null : state.runs().get(me);
    List<Pad> myTaps =
        phase instanceof Repeating && own != null
            ? List.copyOf(state.sequence().subList(0, own.taps()))
            : List.of();
    Map<String, Team> teamOf = state.teamOf();
    return new ColourSequenceView(
        switch (phase) {
          case Watching watching -> "watching";
          case Repeating repeating -> "repeating";
          case Between between -> "between";
          case Result result -> "result";
          case Over over -> "over";
        },
        switch (phase) {
          case Watching watching -> watching.length();
          case Repeating repeating -> repeating.length();
          case Between between -> between.length();
          case Result result -> result.length();
          case Over over -> over.length();
        },
        phase instanceof Watching watching ? watching.step() : 0,
        phase instanceof Watching watching ? watching.lit() : null,
        state.settings().showOnPhones(),
        teamOf.entrySet().stream()
            .map(entry -> {
              PlayerRun run = state.runs().getOrDefault(entry.getKey(), PlayerRun.FRESH);
              return new ColourSequencePlayer(
                  entry.getKey(),
                  entry.getValue(),
                  run.taps(),
                  run.done(),
                  run.outAt(),
                  run.removed());
            })
            .toList(),
        myTaps,
        me,
        switch (phase) {
          case Result result -> result.winners();
          case Over over -> over.winners();
          default -> List.of();
        });
  }
}

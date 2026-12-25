package de.friendsduel.round.countryoutlines;

import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.geography.OutlineKind;
import de.friendsduel.geography.OutlineMap;
import de.friendsduel.geography.OutlineMaps;
import de.friendsduel.geography.PixelFlag;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.countryoutlines.OutlinePhase.Guessing;
import de.friendsduel.round.countryoutlines.OutlinePhase.Over;
import de.friendsduel.round.countryoutlines.OutlinePhase.Revealed;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. A hint that is not due yet is missing, and the solution goes only to a
 * team that has found it until the outline is revealed.
 *
 * @param hints how many hints are shown beside the outline
 * @param worth the points for a right answer now
 * @param outline the shape as run lengths, see {@link OutlineMap}
 * @param land all land as run lengths, with the first hint
 * @param borders the borders of the neighbours as run lengths, with the first hint
 * @param searching the players who still look for the answer
 * @param tried those of them who have used their guess for this hint
 * @param ownWrong the wrong guesses of the viewer at this outline
 */
public record CountryOutlinesView(
    OutlineStage phase,
    int number,
    int count,
    @Nullable OutlineKind kind,
    int hints,
    int worth,
    int secondsPerHint,
    @Nullable String outline,
    @Nullable String land,
    @Nullable String borders,
    @Nullable OutlinePlace place,
    @Nullable String firstLetter,
    List<OutlineSolver> solvers,
    List<String> searching,
    List<String> tried,
    List<String> ownWrong,
    @Nullable OutlineSolution solution,
    Map<Team, Integer> roundPoints) {

  /**
   * @param name missing as long as it would give the answer away
   */
  public record OutlinePlace(@Nullable String name, int x, int y) {}

  public record OutlineSolver(String player, Team team, int points) {}

  /**
   * @param wrong what the others guessed, only once the outline is revealed
   */
  public record OutlineSolution(
      String name,
      String place,
      String fact,
      @Nullable PixelFlag flag,
      List<OutlineWrongGuess> wrong) {}

  public record OutlineWrongGuess(String player, String text) {}

  static CountryOutlinesView of(CountryOutlines round, Viewer viewer, OutlineMaps maps) {
    return switch (round.phase()) {
      case Over over ->
          new CountryOutlinesView(
              OutlineStage.OVER,
              round.entries().size(),
              round.entries().size(),
              null,
              0,
              0,
              round.settings().secondsPerHint(),
              null,
              null,
              null,
              null,
              null,
              List.of(),
              List.of(),
              List.of(),
              List.of(),
              null,
              round.points());
      case Guessing guessing -> showing(round, viewer, maps, guessing.hints(), false);
      case Revealed revealed -> showing(round, viewer, maps, CountryOutlines.HINTS, true);
    };
  }

  private static CountryOutlinesView showing(
      CountryOutlines round, Viewer viewer, OutlineMaps maps, int hints, boolean revealed) {
    OutlineEntry entry = round.entry();
    OutlineMap map = maps.mapOf(entry.id()).orElseThrow();
    boolean knows =
        revealed
            || viewer instanceof Viewer.Player player
                && round.solutionOf(player.team()).isPresent();
    boolean showsPlace = knows || hints >= 2;
    return new CountryOutlinesView(
        revealed ? OutlineStage.REVEALED : OutlineStage.GUESSING,
        round.current() + 1,
        round.entries().size(),
        entry.kind(),
        hints,
        revealed ? 0 : CountryOutlines.pointsWith(hints),
        round.settings().secondsPerHint(),
        map.outline(),
        knows || hints >= 1 ? map.land() : null,
        knows || hints >= 1 ? map.borders() : null,
        showsPlace
            ? new OutlinePlace(
                knows || !entry.placeGivesItAway() ? entry.place() : null,
                map.placeX(),
                map.placeY())
            : null,
        knows || hints >= 3 ? entry.firstLetter() : null,
        solversOf(round),
        names(round.searching()),
        revealed
            ? List.of()
            : names(round.searching().filter(player -> round.hasTried(player, hints))),
        ownWrongOf(round, viewer),
        knows ? solutionOf(round, entry, maps, revealed) : null,
        round.points());
  }

  private static List<OutlineSolver> solversOf(CountryOutlines round) {
    return Arrays.stream(Team.values())
        .flatMap(team -> round.solutionOf(team).stream())
        .map(guess -> new OutlineSolver(guess.player().value(), guess.team(), guess.points()))
        .toList();
  }

  private static List<String> ownWrongOf(CountryOutlines round, Viewer viewer) {
    return viewer instanceof Viewer.Player player
        ? round.guesses().stream()
            .filter(guess -> !guess.right() && guess.player().equals(player.nickname()))
            .map(OutlineGuess::text)
            .toList()
        : List.of();
  }

  private static OutlineSolution solutionOf(
      CountryOutlines round, OutlineEntry entry, OutlineMaps maps, boolean revealed) {
    return new OutlineSolution(
        entry.name(),
        entry.place(),
        entry.fact(),
        maps.flagOf(entry.id()).orElse(null),
        revealed
            ? round.guesses().stream()
                .filter(guess -> !guess.right())
                .map(guess -> new OutlineWrongGuess(guess.player().value(), guess.text()))
                .toList()
            : List.of());
  }

  private static List<String> names(Stream<Nickname> players) {
    return players.map(Nickname::value).toList();
  }
}

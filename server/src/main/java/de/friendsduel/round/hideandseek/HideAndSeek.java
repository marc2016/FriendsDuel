package de.friendsduel.round.hideandseek;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.walking.WorldEdge;
import de.friendsduel.round.walking.WorldMap;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.UnaryOperator;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A round of hide-and-seek.
 *
 * @param half 1 or 2
 * @param hiders the team that hides in this half
 * @param edge the closed part of the world, the same for the whole round
 * @param things what stands in other places in every half, without the costumes
 * @param tick the ticks played since the hiding or the seeking began
 * @param giggles where the hiders were at the last giggle of this half
 * @param removed players the room admin removed during the round
 */
record HideAndSeek(
    HideAndSeekSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    int half,
    Team hiders,
    WorldEdge edge,
    List<Figure> figures,
    List<Thing> things,
    int tick,
    HideAndSeekPhase phase,
    List<WorldPlace> giggles,
    Set<Nickname> removed,
    List<HalfResult> results) {

  // A round saved before bots could play knows no giggles.
  HideAndSeek {
    giggles = giggles == null ? List.of() : giggles;
  }

  Team seekers() {
    return HideAndSeekRules.otherThan(hiders);
  }

  WorldMap world() {
    return World.MAP.openTo(edge);
  }

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  boolean takesPart(Nickname player) {
    return !removed.contains(player)
        && teams.values().stream().anyMatch(players -> players.contains(player));
  }

  Optional<Figure> figureOf(Nickname player) {
    return figures.stream().filter(figure -> figure.player().equals(player)).findFirst();
  }

  /** Everyone who hid in this half, found or not. */
  List<Figure> hidden() {
    return figures.stream().filter(figure -> !figure.seeks()).toList();
  }

  List<Figure> seeking() {
    return figures.stream().filter(Figure::seeks).toList();
  }

  int found() {
    return Math.toIntExact(figures.stream().filter(Figure::found).count());
  }

  /** Whether nobody is left to seek or to be found. */
  boolean isDecided() {
    return seeking().isEmpty() || hidden().stream().allMatch(Figure::found);
  }

  /** The moment of the current tick on the time line of the round. */
  Instant now() {
    return switch (phase) {
      case HideAndSeekPhase.Hiding hiding -> tickAfter(hiding.timeLimit().start());
      case HideAndSeekPhase.Seeking seeking -> tickAfter(seeking.timeLimit().start());
      case HideAndSeekPhase.Reveal reveal -> reveal.timeLimit().start();
      case HideAndSeekPhase.Over over -> Instant.EPOCH;
    };
  }

  private Instant tickAfter(Instant start) {
    return HideAndSeekRules.tickAfter(start, tick);
  }

  HideAndSeek in(HideAndSeekPhase next) {
    return with(figures, tick, next, giggles, removed, results);
  }

  HideAndSeek ticked() {
    return with(figures, tick + 1, phase, giggles, removed, results);
  }

  HideAndSeek withGiggles(List<WorldPlace> places) {
    return with(figures, tick, phase, places, removed, results);
  }

  /** The seeking begins: every tick is counted from here. */
  HideAndSeek seekingFrom(HideAndSeekPhase.Seeking seeking) {
    return with(
        figures.stream().map(Figure::atTheFirstTick).toList(),
        0,
        seeking,
        List.of(),
        removed,
        results);
  }

  HideAndSeek withFigure(Nickname player, UnaryOperator<Figure> change) {
    return with(
        figures.stream()
            .map(figure -> figure.player().equals(player) ? change.apply(figure) : figure)
            .toList(),
        tick,
        phase,
        giggles,
        removed,
        results);
  }

  HideAndSeek without(Nickname player) {
    return with(
        figures.stream().filter(figure -> !figure.player().equals(player)).toList(),
        tick,
        phase,
        giggles,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        results);
  }

  HideAndSeek revealing(HideAndSeekPhase.Reveal reveal, HalfResult result) {
    List<HalfResult> all = new ArrayList<>(results);
    all.add(result);
    return with(figures, tick, reveal, giggles, removed, List.copyOf(all));
  }

  private HideAndSeek with(
      List<Figure> nextFigures,
      int nextTick,
      HideAndSeekPhase nextPhase,
      List<WorldPlace> nextGiggles,
      Set<Nickname> nextRemoved,
      List<HalfResult> nextResults) {
    return new HideAndSeek(
        settings,
        teams,
        seed,
        half,
        hiders,
        edge,
        nextFigures,
        things,
        nextTick,
        nextPhase,
        nextGiggles,
        nextRemoved,
        nextResults);
  }
}

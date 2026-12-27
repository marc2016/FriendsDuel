package de.friendsduel.round.cardgolf;

import static java.util.stream.Collectors.toMap;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.UnaryOperator;

/**
 * A round of "Kartengolf".
 *
 * @param golfers the players who still take part, each with their own ball and hand
 */
record CardGolf(
    CardGolfSettings settings,
    long seed,
    Map<Team, List<Nickname>> teams,
    List<Course> courses,
    int current,
    CardGolfPhase phase,
    List<Golfer> golfers,
    Map<Team, Integer> roundPoints) {

  Course course() {
    return courses.get(current);
  }

  boolean isLastHole() {
    return current == courses.size() - 1;
  }

  Optional<Golfer> golfer(Nickname player) {
    return golfers.stream().filter(golfer -> golfer.player().equals(player)).findFirst();
  }

  boolean isPlaying(Nickname player) {
    return phase instanceof CardGolfPhase.Playing
        && golfer(player).filter(Golfer::isPlaying).isPresent();
  }

  boolean everyoneIsDone() {
    return golfers.stream().noneMatch(Golfer::isPlaying);
  }

  Map<Team, List<Golfer>> golfersByTeam() {
    return teams.entrySet().stream()
        .collect(
            toMap(
                Map.Entry::getKey,
                team ->
                    team.getValue().stream().flatMap(player -> golfer(player).stream()).toList()));
  }

  CardGolf struck(Golfer golfer, Stroke stroke, Instant at) {
    Hand left = golfer.hand().without(stroke.place());
    Hand next =
        left.left() > 0
            ? left
            : Hand.dealt(seed, golfer.player().value(), golfer.hand().number() + 1);
    return eachGolfer(
        other -> other.equals(golfer) ? golfer.struck(stroke, course(), next, at) : other);
  }

  CardGolf eachGolfer(UnaryOperator<Golfer> change) {
    return changed(current, phase, golfers.stream().map(change).toList(), roundPoints);
  }

  CardGolf without(Nickname player) {
    return changed(
        current,
        phase,
        golfers.stream().filter(golfer -> !golfer.player().equals(player)).toList(),
        roundPoints);
  }

  CardGolf in(CardGolfPhase next) {
    return changed(current, next, golfers, roundPoints);
  }

  /** The balls go to the next tee, the hands stay as they are. */
  CardGolf nextHole(CardGolfPhase playing, Instant at) {
    return changed(current + 1, playing, golfers, roundPoints)
        .eachGolfer(golfer -> golfer.teeingOff(courses.get(current + 1), at));
  }

  CardGolf scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return changed(current, phase, golfers, Map.copyOf(sum));
  }

  private CardGolf changed(
      int hole, CardGolfPhase next, List<Golfer> players, Map<Team, Integer> points) {
    return new CardGolf(settings, seed, teams, courses, hole, next, players, points);
  }
}

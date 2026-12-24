package de.friendsduel.round.timeline;

import static java.util.function.Predicate.not;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.timeline.TimelinePhase.Placing;
import de.friendsduel.round.timeline.TimelinePhase.Stealing;
import de.friendsduel.timeline.TimelineCard;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * A round of the timeline. The deck with its years stays on the server; the views show a year only
 * once its card lies on the line.
 *
 * @param first the team that places the first card; from then on the teams take turns
 * @param deck the cards to place, in their order
 * @param line the cards that lie on the line, by year
 */
record Timeline(
    TimelineSettings settings,
    Map<Team, List<Nickname>> teams,
    Team first,
    List<TimelineCard> deck,
    List<TimelineCard> line,
    int current,
    TimelinePhase phase,
    List<TimelineTip> tips,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  TimelineCard card() {
    return deck.get(current);
  }

  boolean isLastCard() {
    return current == deck.size() - 1;
  }

  /** In the second half there are many gaps, so a card counts twice. */
  boolean countsTwice() {
    return current >= deck.size() / 2;
  }

  int points() {
    return settings.points() * (countsTwice() ? 2 : 1);
  }

  int stealPoints() {
    return settings.stealPoints() * (countsTwice() ? 2 : 1);
  }

  /** The team whose card it is; a team without players leaves its cards to the other one. */
  Team placer() {
    Team team = current % 2 == 0 ? first : opponentOf(first);
    return participantsOf(team).isEmpty() ? opponentOf(team) : team;
  }

  static Team opponentOf(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  /** The team that may choose a gap right now, if any. */
  Optional<Team> atTurn() {
    return switch (phase) {
      case Placing placing -> Optional.of(placer());
      case Stealing stealing -> Optional.of(opponentOf(placer()));
      default -> Optional.empty();
    };
  }

  boolean hasPlayers() {
    return teams.keySet().stream().anyMatch(team -> !participantsOf(team).isEmpty());
  }

  List<Nickname> participantsOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream().filter(not(removed::contains)).toList();
  }

  boolean mayChoose(Nickname player) {
    return atTurn().filter(team -> participantsOf(team).contains(player)).isPresent()
        && tipOf(player).filter(TimelineTip::locked).isEmpty();
  }

  Optional<TimelineTip> tipOf(Nickname player) {
    return tips.stream().filter(tip -> tip.player().equals(player)).findFirst();
  }

  boolean everyoneLocked() {
    return atTurn().stream()
        .flatMap(team -> participantsOf(team).stream())
        .allMatch(player -> tipOf(player).filter(TimelineTip::locked).isPresent());
  }

  /** The gaps that can still be chosen: all but the one that has just turned out wrong. */
  List<Integer> openGaps() {
    @Nullable Integer wrongGap = phase instanceof Stealing stealing ? stealing.wrongGap() : null;
    return IntStream.rangeClosed(0, line.size())
        .boxed()
        .filter(gap -> !gap.equals(wrongGap))
        .toList();
  }

  /** Whether the current card belongs there; cards of the same year may lie in any order. */
  boolean fits(int gap) {
    int year = card().year();
    return (gap == 0 || line.get(gap - 1).year() <= year)
        && (gap == line.size() || year <= line.get(gap).year());
  }

  int rightGap() {
    return IntStream.rangeClosed(0, line.size()).filter(this::fits).findFirst().orElseThrow();
  }

  /** The gap with the most tips; of several, the one that got its first tip earliest. */
  Optional<Integer> chosenGap() {
    Map<Integer, List<TimelineTip>> byGap =
        tips.stream().collect(Collectors.groupingBy(TimelineTip::gap));
    return byGap.entrySet().stream()
        .min(
            Comparator.<Map.Entry<Integer, List<TimelineTip>>>comparingInt(
                    entry -> -entry.getValue().size())
                .thenComparing(entry ->
                    entry.getValue().stream()
                        .map(TimelineTip::at)
                        .min(Comparator.naturalOrder())
                        .orElseThrow())
                .thenComparing(Map.Entry::getKey))
        .map(Map.Entry::getKey);
  }

  Timeline in(TimelinePhase next) {
    return new Timeline(
        settings, teams, first, deck, line, current, next, tips, removed, roundPoints);
  }

  Timeline withTips(List<TimelineTip> changed) {
    return new Timeline(
        settings, teams, first, deck, line, current, phase, changed, removed, roundPoints);
  }

  Timeline with(TimelineTip tip) {
    return withTips(
        Stream.concat(
                tips.stream().filter(other -> !other.player().equals(tip.player())), Stream.of(tip))
            .toList());
  }

  Timeline without(Nickname player) {
    return new Timeline(
        settings,
        teams,
        first,
        deck,
        line,
        current,
        phase,
        tips.stream().filter(tip -> !tip.player().equals(player)).toList(),
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  /** The current card lies on the line, and its points are counted. */
  Timeline withCardOnLine(TimelineResult result) {
    List<TimelineCard> longer = new ArrayList<>(line);
    longer.add(result.position(), card());
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    if (result.scorer() != null) {
      sum.merge(result.scorer(), result.points(), Integer::sum);
    }
    return new Timeline(
        settings,
        teams,
        first,
        deck,
        List.copyOf(longer),
        current,
        phase,
        List.of(),
        removed,
        Map.copyOf(sum));
  }

  Timeline withNextCard(TimelinePhase placing) {
    return new Timeline(
        settings, teams, first, deck, line, current + 1, placing, List.of(), removed, roundPoints);
  }
}

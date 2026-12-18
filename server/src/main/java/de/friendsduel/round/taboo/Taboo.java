package de.friendsduel.round.taboo;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.taboo.TabooPhase.Explaining;
import de.friendsduel.round.taboo.TabooPhase.Over;
import de.friendsduel.taboo.TabooCard;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * The state of a taboo round. The deck holds whole cards and never leaves the server; {@code
 * nextCard} is the place of the first card not yet shown. {@code turn} is the place in {@code
 * turns} of the running turn, or in {@code Ready} of the next one.
 */
record Taboo(
    TabooSettings settings,
    Map<Team, List<Nickname>> teams,
    Team startingTeam,
    List<TabooCard> deck,
    int nextCard,
    List<TabooTurn> turns,
    int turn,
    TabooPhase phase,
    List<TabooDoneCard> doneCards,
    List<TabooLine> lines,
    int turnPoints,
    @Nullable TabooPreviousTurn previousTurn,
    Map<Team, Integer> points,
    Set<Nickname> removed,
    @Nullable Instant buzzerLockedUntil) {

  Taboo {
    teams = Map.copyOf(teams);
    deck = List.copyOf(deck);
    turns = List.copyOf(turns);
    doneCards = List.copyOf(doneCards);
    lines = List.copyOf(lines);
    points = Map.copyOf(points);
    removed = Set.copyOf(removed);
  }

  static Taboo over(TabooSettings settings, Map<Team, List<Nickname>> teams, Team startingTeam) {
    return new Taboo(
        settings,
        teams,
        startingTeam,
        List.of(),
        0,
        List.of(),
        0,
        new Over(),
        List.of(),
        List.of(),
        0,
        null,
        noPoints(),
        Set.of(),
        null);
  }

  static Map<Team, Integer> noPoints() {
    Map<Team, Integer> none = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      none.put(team, 0);
    }
    return none;
  }

  Optional<TabooTurn> currentTurn() {
    return turn < turns.size() ? Optional.of(turns.get(turn)) : Optional.empty();
  }

  Optional<TabooCard> runningCard() {
    return phase instanceof Explaining explaining
        ? Optional.of(deck.get(explaining.card()))
        : Optional.empty();
  }

  boolean participates(Nickname player) {
    return !removed.contains(player)
        && teams.values().stream().anyMatch(members -> members.contains(player));
  }

  Optional<Team> teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst();
  }

  boolean isExplainer(Nickname player) {
    return currentTurn().filter(current -> current.explainer().equals(player)).isPresent();
  }

  boolean isGuardian(Nickname player) {
    return currentTurn()
        .filter(current -> teamOf(player).filter(team -> team != current.team()).isPresent())
        .isPresent();
  }

  boolean isGuesser(Nickname player) {
    return currentTurn()
        .filter(current -> !current.explainer().equals(player))
        .filter(current -> teamOf(player).filter(team -> team == current.team()).isPresent())
        .isPresent();
  }

  boolean hasCardsLeft() {
    return nextCard < deck.size();
  }

  Taboo in(TabooPhase next) {
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard,
        turns,
        turn,
        next,
        doneCards,
        lines,
        turnPoints,
        previousTurn,
        points,
        removed,
        buzzerLockedUntil);
  }

  Taboo showingNextCard(Explaining explaining, @Nullable Instant lockedUntil) {
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard + 1,
        turns,
        turn,
        explaining,
        doneCards,
        List.of(),
        turnPoints,
        previousTurn,
        points,
        removed,
        lockedUntil);
  }

  Taboo withDone(TabooDoneCard done, int pointsChange) {
    Team team = currentTurn().orElseThrow().team();
    Map<Team, Integer> changed = new EnumMap<>(points);
    changed.merge(team, pointsChange, Integer::sum);
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard,
        turns,
        turn,
        phase,
        Stream.concat(doneCards.stream(), Stream.of(done)).toList(),
        lines,
        turnPoints + pointsChange,
        previousTurn,
        changed,
        removed,
        buzzerLockedUntil);
  }

  Taboo withLine(TabooLine line) {
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard,
        turns,
        turn,
        phase,
        doneCards,
        Stream.concat(lines.stream(), Stream.of(line)).toList(),
        turnPoints,
        previousTurn,
        points,
        removed,
        buzzerLockedUntil);
  }

  Taboo unlocked() {
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard,
        turns,
        turn,
        phase,
        doneCards,
        lines,
        turnPoints,
        previousTurn,
        points,
        removed,
        null);
  }

  /** Ends the running turn: its cards become the result of the turn before. */
  Taboo turnEnded(TabooPhase next) {
    TabooTurn ended = currentTurn().orElseThrow();
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard,
        turns,
        turn + 1,
        next,
        List.of(),
        List.of(),
        0,
        new TabooPreviousTurn(ended.team(), ended.explainer().value(), turnPoints, doneCards),
        points,
        removed,
        null);
  }

  /** Marks a player as removed and plans the turns not yet begun again without them. */
  Taboo without(Nickname player, boolean currentTurnBegun) {
    Set<Nickname> withoutPlayer =
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet());
    int firstOpen = currentTurnBegun ? turn + 1 : turn;
    List<TabooTurn> kept = turns.subList(0, Math.min(firstOpen, turns.size()));
    int nextSlot = kept.isEmpty() ? 0 : kept.getLast().slot() + 1;
    List<TabooTurn> planned =
        Stream.concat(
                kept.stream(),
                TurnPlan.from(nextSlot, teams, startingTeam, settings.turnsPerTeam(), withoutPlayer)
                    .stream())
            .toList();
    return new Taboo(
        settings,
        teams,
        startingTeam,
        deck,
        nextCard,
        planned,
        turn,
        phase,
        doneCards,
        lines,
        turnPoints,
        previousTurn,
        points,
        withoutPlayer,
        buzzerLockedUntil);
  }
}

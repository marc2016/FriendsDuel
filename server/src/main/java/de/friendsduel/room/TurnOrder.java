package de.friendsduel.room;

import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import java.util.stream.Stream;

public record TurnOrder(
    Map<Team, List<Nickname>> order,
    Map<Team, List<Nickname>> lineUp,
    Map<Team, Integer> nextTurnPosition) {

  static TurnOrder fixedAt(Map<Team, List<Nickname>> order) {
    return new TurnOrder(order, Team.perTeam(team -> List.of()), Team.perTeam(team -> 0));
  }

  TurnOrder forNextRound(Predicate<Nickname> connected) {
    Map<Team, List<Nickname>> nextLineUp =
        Team.perTeam(team -> lineUpFrom(order.get(team), nextTurnPosition.get(team), connected));
    return new TurnOrder(
        order,
        nextLineUp,
        Team.perTeam(team ->
            positionAfterTheFrontOf(
                nextLineUp.get(team), order.get(team), nextTurnPosition.get(team))));
  }

  TurnOrder withLateJoiner(Nickname player, Team team) {
    return new TurnOrder(
        Team.perTeam(each -> each == team ? appended(order.get(each), player) : order.get(each)),
        lineUp,
        nextTurnPosition);
  }

  /** Whoever is in the order takes part in the running round from now on. */
  TurnOrder withPlayerInTheRound(Nickname player, Team team) {
    return new TurnOrder(
        order,
        Team.perTeam(each -> each == team ? appended(lineUp.get(each), player) : lineUp.get(each)),
        nextTurnPosition);
  }

  TurnOrder without(Nickname player) {
    return new TurnOrder(
        Team.perTeam(team -> withoutPlayer(order.get(team), player)),
        Team.perTeam(team -> withoutPlayer(lineUp.get(team), player)),
        Team.perTeam(team -> nextTurnPositionWithout(player, team)));
  }

  boolean takesPartInTheRound(Nickname player) {
    return lineUp.values().stream().anyMatch(players -> players.contains(player));
  }

  private int nextTurnPositionWithout(Nickname player, Team team) {
    int removedAt = order.get(team).indexOf(player);
    int position = nextTurnPosition.get(team);
    return removedAt >= 0 && removedAt < position ? position - 1 : position;
  }

  // The position may lie past the end of the order, so that a player who joins after the one
  // in front, at the end of the order, is next.
  private static List<Nickname> lineUpFrom(
      List<Nickname> order, int position, Predicate<Nickname> connected) {
    return rotated(order, order.isEmpty() ? 0 : position % order.size()).stream()
        .filter(connected)
        .toList();
  }

  private static int positionAfterTheFrontOf(
      List<Nickname> lineUp, List<Nickname> order, int positionWithoutFront) {
    return lineUp.isEmpty() ? positionWithoutFront : order.indexOf(lineUp.getFirst()) + 1;
  }

  static List<Nickname> withoutPlayer(List<Nickname> players, Nickname player) {
    return players.stream().filter(each -> !each.equals(player)).toList();
  }

  static List<Nickname> appended(List<Nickname> players, Nickname player) {
    return Stream.concat(players.stream(), Stream.of(player)).toList();
  }

  private static List<Nickname> rotated(List<Nickname> players, int newFirst) {
    return Stream.concat(
            players.subList(newFirst, players.size()).stream(),
            players.subList(0, newFirst).stream())
        .toList();
  }
}

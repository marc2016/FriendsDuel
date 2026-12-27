package de.friendsduel.round.islandduel;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.islandduel.IslandDuelPhase.Building;
import de.friendsduel.round.islandduel.IslandDuelPhase.Rolling;
import de.friendsduel.round.islandduel.IslandDuelPhase.Settling;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * An island duel.
 *
 * @param teams the players, without those the room admin removed; the first of each team builds,
 *     and goes to the end afterwards
 * @param stocks what each team has in store
 * @param round the number of the current round, 0 while the first villages are founded
 * @param firstTeam who founds the first village and throws the first dice
 * @param tips where teammates of the builders would build, for the own team only
 */
record IslandDuel(
    IslandDuelSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    Team firstTeam,
    Island island,
    Map<Team, IslandStock> stocks,
    int round,
    List<IslandTip> tips,
    IslandDuelPhase phase) {

  static Team opponentOf(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of());
  }

  boolean hasPlayers() {
    return Arrays.stream(Team.values()).anyMatch(team -> !playersOf(team).isEmpty());
  }

  Optional<Team> teamOf(Nickname player) {
    return Arrays.stream(Team.values())
        .filter(team -> playersOf(team).contains(player))
        .findFirst();
  }

  IslandStock stockOf(Team team) {
    return stocks.getOrDefault(team, IslandStock.EMPTY);
  }

  /** Who builds for the team: another one for every first village and in every round. */
  Optional<Nickname> builderOf(Team team) {
    return playersOf(team).stream().findFirst();
  }

  /** Who throws the dice in this round; the teams take turns as long as both have players. */
  Team roller() {
    Team team = round % 2 == 1 ? firstTeam : opponentOf(firstTeam);
    return playersOf(team).isEmpty() ? opponentOf(team) : team;
  }

  /**
   * The team that founds the next village, if one is missing: the team that began chooses first and
   * last, so that nobody has the better pick twice.
   */
  Optional<Team> nextToSettle() {
    Team second = opponentOf(firstTeam);
    if (misses(firstTeam, 1)) {
      return Optional.of(firstTeam);
    }
    if (misses(second, IslandRules.VILLAGES_AT_THE_START)) {
      return Optional.of(second);
    }
    return misses(firstTeam, IslandRules.VILLAGES_AT_THE_START)
        ? Optional.of(firstTeam)
        : Optional.empty();
  }

  private boolean misses(Team team, int villages) {
    return !playersOf(team).isEmpty() && island.housesOf(team).count() < villages;
  }

  /** Whether the builder of this team may do something right now. */
  boolean isAtTurn(Team team) {
    return switch (phase) {
      case Settling settling -> settling.team() == team;
      case Rolling rolling -> rolling.team() == team;
      case Building building -> !building.done().contains(team);
      default -> false;
    };
  }

  /** Whether the team can still do anything with what it has in store. */
  boolean canBuildOrSwap(Team team) {
    IslandStock stock = stockOf(team);
    return Arrays.stream(IslandResource.values()).anyMatch(stock::canSwap)
        || (stock.pays(IslandBuilding.ROAD) && !island.roadPlaces(team).isEmpty())
        || (stock.pays(IslandBuilding.VILLAGE) && !island.villagePlaces(team).isEmpty())
        || (stock.pays(IslandBuilding.CASTLE) && !island.castlePlaces(team).isEmpty());
  }

  boolean isDecided() {
    return round >= settings.rounds()
        || Arrays.stream(Team.values())
            .anyMatch(team -> island.pointsOf(team) >= settings.pointsToWin());
  }

  IslandDuel in(IslandDuelPhase next) {
    return with(teams, island, stocks, round, tips, next);
  }

  IslandDuel inRound(int next) {
    return with(teams, island, stocks, next, tips, phase);
  }

  IslandDuel with(Island next) {
    return with(teams, next, stocks, round, tips, phase);
  }

  IslandDuel withStock(Team team, IslandStock stock) {
    Map<Team, IslandStock> next = new EnumMap<>(Team.class);
    next.putAll(stocks);
    next.put(team, stock);
    return with(teams, island, next, round, tips, phase);
  }

  IslandDuel withTip(IslandTip tip) {
    List<IslandTip> next =
        Stream.concat(
                tips.stream().filter(other -> !other.player().equals(tip.player())), Stream.of(tip))
            .toList();
    return with(teams, island, stocks, round, next, phase);
  }

  IslandDuel withoutTips() {
    return with(teams, island, stocks, round, List.of(), phase);
  }

  /** The next player of the team builds. */
  IslandDuel withNextBuilder(Team team) {
    List<Nickname> players = playersOf(team);
    Map<Team, List<Nickname>> next = new EnumMap<>(Team.class);
    next.putAll(teams);
    next.put(team, Stream.concat(players.stream().skip(1), players.stream().limit(1)).toList());
    return with(next, island, stocks, round, tips, phase);
  }

  IslandDuel without(Nickname player) {
    Map<Team, List<Nickname>> next = new EnumMap<>(Team.class);
    teams.forEach((team, players) ->
        next.put(team, players.stream().filter(other -> !other.equals(player)).toList()));
    List<IslandTip> nextTips = tips.stream().filter(tip -> !tip.player().equals(player)).toList();
    return with(next, island, stocks, round, nextTips, phase);
  }

  private IslandDuel with(
      Map<Team, List<Nickname>> nextTeams,
      Island nextIsland,
      Map<Team, IslandStock> nextStocks,
      int nextRound,
      List<IslandTip> nextTips,
      IslandDuelPhase nextPhase) {
    return new IslandDuel(
        settings,
        nextTeams,
        seed,
        firstTeam,
        nextIsland,
        nextStocks,
        nextRound,
        nextTips,
        nextPhase);
  }

  /** All points for the team with more victory points, for both when they are level. */
  Map<Team, Integer> roundPoints() {
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      boolean ahead = island.pointsOf(team) >= island.pointsOf(opponentOf(team));
      points.put(team, ahead && !playersOf(team).isEmpty() ? settings.points() : 0);
    }
    return points;
  }
}

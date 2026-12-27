package de.friendsduel.round.islandduel;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.islandduel.IslandDuelPhase.Building;
import de.friendsduel.round.islandduel.IslandDuelPhase.Harvest;
import de.friendsduel.round.islandduel.IslandDuelPhase.Over;
import de.friendsduel.round.islandduel.IslandDuelPhase.Result;
import de.friendsduel.round.islandduel.IslandDuelPhase.Rolling;
import de.friendsduel.round.islandduel.IslandDuelPhase.Settling;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Everything on the island and the stocks are open; only the tips and the
 * places to build are for the own team.
 *
 * @param phase {@code settling}, {@code rolling}, {@code harvest}, {@code building}, {@code result}
 *     or {@code over}
 * @param teams red first
 * @param dice of this round, once they are thrown
 * @param me the viewer's nickname, only for a player of the round
 * @param places where the viewer's team may build right now, whether it can pay or not
 * @param roundPoints what the duel brings each team, once it is over
 */
public record IslandDuelView(
    String phase,
    int round,
    int rounds,
    int target,
    List<IslandField> fields,
    List<IslandHouse> houses,
    List<IslandBuiltRoad> roads,
    List<IslandTeam> teams,
    @Nullable IslandDice dice,
    @Nullable String me,
    @Nullable Team myTeam,
    @Nullable IslandPlaces places,
    List<IslandSeenTip> tips,
    Map<IslandBuilding, Map<IslandResource, Integer>> prices,
    @Nullable Map<Team, Integer> roundPoints) {

  /**
   * @param builder who builds for the team in this round
   * @param atTurn whether the builder has something to do right now
   * @param longestRoad how many roads the team has in one line
   * @param longRoad whether it has the points for the longest road
   * @param harvest what the dice have just brought it
   */
  public record IslandTeam(
      Team team,
      int points,
      IslandStock stock,
      @Nullable String builder,
      boolean atTurn,
      int longestRoad,
      boolean longRoad,
      @Nullable IslandStock harvest) {}

  public record IslandPlaces(
      List<IslandRoad> roads, List<Integer> villages, List<Integer> castles) {}

  /**
   * @param command the place in the words the device sends, such as {@code village 31}
   */
  public record IslandSeenTip(String nickname, String command) {}

  private static final Map<IslandBuilding, Map<IslandResource, Integer>> PRICES = pricesOfAll();

  private static Map<IslandBuilding, Map<IslandResource, Integer>> pricesOfAll() {
    Map<IslandBuilding, Map<IslandResource, Integer>> prices = new EnumMap<>(IslandBuilding.class);
    for (IslandBuilding building : IslandBuilding.values()) {
      prices.put(building, building.price());
    }
    return prices;
  }

  static IslandDuelView of(IslandDuel duel, Viewer viewer) {
    @Nullable Nickname me =
        viewer instanceof Viewer.Player player && duel.teamOf(player.nickname()).isPresent()
            ? player.nickname()
            : null;
    @Nullable Team myTeam = me == null ? null : duel.teamOf(me).orElse(null);
    boolean finished = duel.phase() instanceof Result || duel.phase() instanceof Over;
    Island island = duel.island();
    return new IslandDuelView(
        nameOf(duel.phase()),
        duel.round(),
        duel.settings().rounds(),
        duel.settings().pointsToWin(),
        island.fields(),
        island.houses(),
        island.roads(),
        Arrays.stream(Team.values()).map(team -> teamView(duel, team)).toList(),
        switch (duel.phase()) {
          case Harvest harvest -> harvest.dice();
          case Building building -> building.dice();
          default -> null;
        },
        me == null ? null : me.value(),
        myTeam,
        myTeam != null && duel.isAtTurn(myTeam) ? placesOf(duel, myTeam) : null,
        duel.tips().stream()
            .filter(tip -> myTeam != null && duel.playersOf(myTeam).contains(tip.player()))
            .map(tip -> new IslandSeenTip(tip.player().value(), tip.command()))
            .toList(),
        PRICES,
        finished ? duel.roundPoints() : null);
  }

  private static String nameOf(IslandDuelPhase phase) {
    return switch (phase) {
      case Settling settling -> "settling";
      case Rolling rolling -> "rolling";
      case Harvest harvest -> "harvest";
      case Building building -> "building";
      case Result result -> "result";
      case Over over -> "over";
    };
  }

  private static IslandTeam teamView(IslandDuel duel, Team team) {
    Island island = duel.island();
    return new IslandTeam(
        team,
        island.pointsOf(team),
        duel.stockOf(team),
        duel.builderOf(team).map(Nickname::value).orElse(null),
        duel.isAtTurn(team),
        island.longestRoadOf(team),
        island.longRoad() == team,
        duel.phase() instanceof Harvest harvest ? harvest.yields().get(team) : null);
  }

  private static @Nullable IslandPlaces placesOf(IslandDuel duel, Team team) {
    Island island = duel.island();
    return switch (duel.phase()) {
      case Settling settling -> new IslandPlaces(List.of(), island.freeCorners(), List.of());
      case Building building ->
          new IslandPlaces(
              island.roadPlaces(team), island.villagePlaces(team), island.castlePlaces(team));
      default -> null;
    };
  }
}

package de.friendsduel.round.towerdefense;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.towerdefense.TowerDefensePhase.FinalWhistle;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/** What everybody sees of a tower defense round: everything. Players also get their nickname. */
public record TowerDefenseView(
    String phase,
    String fieldMode,
    List<TowerDefensePlayer> players,
    List<TowerDefenseField> fields,
    Map<Team, Integer> breakthroughs,
    List<Team> winners,
    @Nullable String me,
    TowerDefensePrices rules) {

  /**
   * A player of the round with the colour of his monsters, the field he builds on and the field his
   * monsters go to; both empty once he was removed.
   */
  public record TowerDefensePlayer(
      String nickname,
      Team team,
      String colour,
      @Nullable String field,
      @Nullable String opponentField) {}

  /**
   * A field: its builders' coins and income per tick, the buildings, the monsters, the way from the
   * gate to the goal as places, the monsters waiting for the next tick and how many got through.
   */
  public record TowerDefenseField(
      String id,
      Team team,
      String owner,
      @Nullable String player,
      int width,
      int rows,
      int coins,
      int income,
      List<TowerDefenseBuilding> buildings,
      List<TowerDefenseMonster> monsters,
      List<Integer> path,
      int waiting,
      int letThrough) {}

  public record TowerDefenseBuilding(int place, TowerDefenseBuildingKind kind) {}

  public record TowerDefenseMonster(int number, String sender, int place, int health) {}

  public record TowerDefensePrices(
      int cannon,
      int barrier,
      int monster,
      int incomePerPlayer,
      int cannonRange,
      int cannonDamage,
      int monsterHealth) {}

  private static final TowerDefensePrices PRICES =
      new TowerDefensePrices(
          TowerDefenseRules.CANNON_PRICE,
          TowerDefenseRules.BARRIER_PRICE,
          TowerDefenseRules.MONSTER_PRICE,
          TowerDefenseRules.INCOME,
          TowerDefenseRules.CANNON_RANGE,
          TowerDefenseRules.CANNON_DAMAGE,
          TowerDefenseRules.MONSTER_HEALTH);

  static TowerDefenseView of(TowerDefense round, Viewer viewer) {
    return new TowerDefenseView(
        round.phase() instanceof FinalWhistle ? "finalWhistle" : "playing",
        round.settings().fieldMode(),
        playersOf(round),
        round.fields().stream().map(field -> fieldOf(round, field)).toList(),
        Map.of(
            Team.RED, round.breakthroughs().getOrDefault(Team.RED, 0),
            Team.BLUE, round.breakthroughs().getOrDefault(Team.BLUE, 0)),
        round.phase() instanceof FinalWhistle whistle ? whistle.winners() : List.of(),
        viewer instanceof Viewer.Player player ? player.nickname().value() : null,
        PRICES);
  }

  private static List<TowerDefensePlayer> playersOf(TowerDefense round) {
    return Stream.of(Team.RED, Team.BLUE)
        .flatMap(team ->
            round.teams().getOrDefault(team, List.of()).stream()
                .map(player -> playerOf(round, team, player)))
        .toList();
  }

  private static TowerDefensePlayer playerOf(TowerDefense round, Team team, Nickname player) {
    var assignment = round.assignmentOf(player);
    return new TowerDefensePlayer(
        player.value(),
        team,
        round.colourOf(player),
        assignment.map(Opponents.Assignment::field).orElse(null),
        assignment.flatMap(Opponents.Assignment::opponentField).orElse(null));
  }

  private static TowerDefenseField fieldOf(TowerDefense round, Field field) {
    Paths paths = field.paths();
    return new TowerDefenseField(
        field.id(),
        field.team(),
        field.ownerName(),
        field.owner() == null ? null : field.owner().value(),
        field.width(),
        TowerDefenseRules.ROWS,
        field.coins(),
        round.incomeOf(field),
        field.buildings().stream()
            .sorted(Comparator.comparingInt(Building::place))
            .map(building -> new TowerDefenseBuilding(building.place(), building.kind()))
            .toList(),
        field.monsters().stream()
            .map(monster ->
                new TowerDefenseMonster(
                    monster.number(), monster.sender().value(), monster.place(), monster.health()))
            .toList(),
        paths.wayFrom(field.gate()),
        field.waiting().size(),
        field.letThrough());
  }
}

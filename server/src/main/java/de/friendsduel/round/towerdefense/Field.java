package de.friendsduel.round.towerdefense;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * A playing field: a team field that a whole team builds on, or the own field of one player. It
 * holds the coins of its builders, the buildings, the monsters on it and those sent to its gate for
 * the next tick.
 */
record Field(
    String id,
    Team team,
    @Nullable Nickname owner,
    int width,
    int coins,
    List<Building> buildings,
    List<Monster> monsters,
    List<Monster> waiting,
    int letThrough) {

  static String teamFieldId(Team team) {
    return "team:" + team.name();
  }

  static String playerFieldId(Nickname player) {
    return "player:" + player.value();
  }

  static Field ofTeam(Team team, int players) {
    return new Field(
        teamFieldId(team),
        team,
        null,
        TowerDefenseRules.TEAM_FIELD_WIDTH,
        TowerDefenseRules.START_COINS * players,
        List.of(),
        List.of(),
        List.of(),
        0);
  }

  static Field ofPlayer(Team team, Nickname player) {
    return new Field(
        playerFieldId(player),
        team,
        player,
        TowerDefenseRules.PLAYER_FIELD_WIDTH,
        TowerDefenseRules.START_COINS,
        List.of(),
        List.of(),
        List.of(),
        0);
  }

  String ownerName() {
    return owner == null ? "Team " + team.displayName() : owner.value();
  }

  int gate() {
    return Paths.gate(width);
  }

  int goal() {
    return Paths.goal(width);
  }

  int places() {
    return Paths.places(width);
  }

  int mostMonsters() {
    return owner == null
        ? TowerDefenseRules.MOST_MONSTERS_ON_TEAM_FIELD
        : TowerDefenseRules.MOST_MONSTERS_ON_PLAYER_FIELD;
  }

  boolean isFull() {
    return monsters.size() + waiting.size() >= mostMonsters();
  }

  Set<Integer> blocked() {
    return buildings.stream().map(Building::place).collect(Collectors.toSet());
  }

  Optional<Building> buildingAt(int place) {
    return buildings.stream().filter(building -> building.place() == place).findFirst();
  }

  boolean hasMonsterAt(int place) {
    return monsters.stream().anyMatch(monster -> monster.place() == place);
  }

  Paths paths() {
    return Paths.of(width, blocked());
  }

  Field withCoins(int next) {
    return new Field(id, team, owner, width, next, buildings, monsters, waiting, letThrough);
  }

  Field with(Building building) {
    return new Field(
        id,
        team,
        owner,
        width,
        coins - building.kind().price(),
        Stream.concat(buildings.stream(), Stream.of(building)).toList(),
        monsters,
        waiting,
        letThrough);
  }

  Field withWaiting(Monster monster) {
    return new Field(
        id,
        team,
        owner,
        width,
        coins,
        buildings,
        monsters,
        Stream.concat(waiting.stream(), Stream.of(monster)).toList(),
        letThrough);
  }

  Field withoutWaitingOf(Nickname sender) {
    return new Field(
        id,
        team,
        owner,
        width,
        coins,
        buildings,
        monsters,
        waiting.stream().filter(monster -> !monster.sender().equals(sender)).toList(),
        letThrough);
  }

  Field afterTick(List<Monster> nextMonsters, int brokenThrough) {
    return new Field(
        id,
        team,
        owner,
        width,
        coins,
        buildings,
        nextMonsters,
        List.of(),
        letThrough + brokenThrough);
  }
}

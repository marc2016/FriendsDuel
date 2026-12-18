package de.friendsduel.round.towerdefense;

import java.time.Duration;
import java.util.List;

/**
 * The fixed values of the first version of the tower defense, in one place so that a test game can
 * tune them.
 */
final class TowerDefenseRules {

  static final int ROWS = 14;
  static final int TEAM_FIELD_WIDTH = 15;
  static final int PLAYER_FIELD_WIDTH = 7;

  static final int START_COINS = 40;
  static final int INCOME = 2;

  static final int CANNON_PRICE = 30;
  static final int BARRIER_PRICE = 10;
  static final int MONSTER_PRICE = 5;

  static final int CANNON_DAMAGE = 10;
  static final int CANNON_RANGE = 2;
  static final int MONSTER_HEALTH = 40;

  static final int MOST_MONSTERS_ON_PLAYER_FIELD = 30;
  static final int MOST_MONSTERS_ON_TEAM_FIELD = 60;

  static final Duration TICK = Duration.ofSeconds(1);
  static final Duration FINAL_WHISTLE = Duration.ofSeconds(8);

  /** The monster colours by name; the look decides how each one looks. */
  static final List<String> MONSTER_COLOURS =
      List.of(
          "pink",
          "orange",
          "lime",
          "violet",
          "cyan",
          "yellow",
          "coral",
          "sky",
          "mint",
          "lavender",
          "peach",
          "white");

  private TowerDefenseRules() {}
}

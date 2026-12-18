package de.friendsduel.round.towerdefense;

public enum TowerDefenseBuildingKind {
  CANNON(TowerDefenseRules.CANNON_PRICE),
  BARRIER(TowerDefenseRules.BARRIER_PRICE);

  private final int price;

  TowerDefenseBuildingKind(int price) {
    this.price = price;
  }

  int price() {
    return price;
  }
}

package de.friendsduel.round.stackingtower;

/** A brick in a tower: its left edge, its width and whether it sat perfectly. */
public record Brick(int position, int width, boolean perfect) {

  static final Brick BASE =
      new Brick(StackingTowerRules.BASE_POSITION, StackingTowerRules.BASE_WIDTH, false);
}

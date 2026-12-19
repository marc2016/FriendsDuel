package de.friendsduel.round.stackingtower;

import org.jspecify.annotations.Nullable;

/**
 * What became of a falling brick on top of the tower.
 *
 * @param placed the brick that stays, empty when it missed
 * @param cutPosition where the part that fell off begins, the whole brick when it missed
 * @param cutWidth the width of the part that fell off, 0 when perfect
 */
record Placement(Outcome outcome, @Nullable Brick placed, int cutPosition, int cutWidth) {

  enum Outcome {
    PERFECT,
    CUT,
    MISS
  }

  static Placement of(Brick top, int position) {
    int width = top.width();
    int off = position - top.position();
    if (Math.abs(off) <= StackingTowerRules.PERFECT_TOLERANCE) {
      return new Placement(Outcome.PERFECT, new Brick(top.position(), width, true), position, 0);
    }
    if (Math.abs(off) >= width) {
      return new Placement(Outcome.MISS, null, position, width);
    }
    if (off > 0) {
      return new Placement(
          Outcome.CUT, new Brick(position, width - off, false), top.position() + width, off);
    }
    return new Placement(
        Outcome.CUT, new Brick(top.position(), width + off, false), position, -off);
  }
}

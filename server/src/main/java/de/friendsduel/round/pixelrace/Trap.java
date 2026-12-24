package de.friendsduel.round.pixelrace;

/**
 * A puddle of oil or a banana skin on the road.
 *
 * @param until the tick in which it disappears
 */
record Trap(int id, Extra kind, double x, double y, int until) {

  double radius() {
    return kind == Extra.OEL ? RaceRules.OIL_RADIUS : RaceRules.BANANA_RADIUS;
  }
}

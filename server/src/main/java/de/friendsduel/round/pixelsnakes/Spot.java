package de.friendsduel.round.pixelsnakes;

/** A place in the arena, in units of which a snake is 12 wide; 0, 0 is the top left corner. */
record Spot(double x, double y) {

  /** Rounded to hundredths, as the devices get it, so that both sides reckon with the same. */
  static Spot rounded(double x, double y) {
    return new Spot(Math.round(x * 100) / 100.0, Math.round(y * 100) / 100.0);
  }

  double distanceTo(Spot other) {
    return Math.hypot(other.x - x, other.y - y);
  }

  /** The place so far away in this direction, an angle in radians, clockwise from the right. */
  Spot towards(double angle, double distance) {
    return rounded(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance);
  }

  double angleTo(Spot other) {
    return Math.atan2(other.y - y, other.x - x);
  }
}

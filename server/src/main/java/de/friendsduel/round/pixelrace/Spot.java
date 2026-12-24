package de.friendsduel.round.pixelrace;

record Spot(double x, double y) {

  double distanceTo(double otherX, double otherY) {
    return Math.hypot(otherX - x, otherY - y);
  }
}

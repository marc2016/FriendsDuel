package de.friendsduel.round.sockhunt;

/** How far away a sock flies: the farther, the smaller, higher up and more valuable. */
public enum SockDistance {
  NEAR(1, 3, 205, 275, 4500, 6000),
  MIDDLE(2, 2, 115, 190, 5000, 6500),
  FAR(3, 1.5, 45, 95, 5500, 7500);

  private final int points;
  private final double scale;
  private final int highest;
  private final int lowest;
  private final int leastMillis;
  private final int mostMillis;

  SockDistance(int points, double scale, int highest, int lowest, int leastMillis, int mostMillis) {
    this.points = points;
    this.scale = scale;
    this.highest = highest;
    this.lowest = lowest;
    this.leastMillis = leastMillis;
    this.mostMillis = mostMillis;
  }

  int points() {
    return points;
  }

  /** How many pixels of the yard one pixel of the sock takes. */
  double scale() {
    return scale;
  }

  /** The height of a flight, for a chance between 0 and 1. */
  double height(double chance) {
    return highest + chance * (lowest - highest);
  }

  int millis(double chance) {
    return (int) Math.round(leastMillis + chance * (mostMillis - leastMillis));
  }
}

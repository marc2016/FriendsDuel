package de.friendsduel.round.alienalarm;

/**
 * An alien on its way to the station.
 *
 * @param colour the number of the attacker who sent it
 * @param pathX where it would be if it walked straight ahead
 */
record Alien(int id, AlienKind kind, int colour, double pathX, double pathY, int health, int age) {

  private static final double SWAY = 16;

  static Alien of(int id, AlienKind kind, int colour, double x, double y) {
    return new Alien(id, kind, colour, x, y, kind.health(), 0);
  }

  private double toMiddleX() {
    return AlienAlarmRules.MIDDLE_X - pathX;
  }

  private double toMiddleY() {
    return AlienAlarmRules.MIDDLE_Y - pathY;
  }

  private double sway() {
    return kind == AlienKind.FLITZER ? Math.sin(age * 0.35) * SWAY : 0;
  }

  double placeX() {
    return pathX - toMiddleY() / distance() * sway();
  }

  double placeY() {
    return pathY + toMiddleX() / distance() * sway();
  }

  private double distance() {
    return Math.max(1, Math.hypot(toMiddleX(), toMiddleY()));
  }

  /** The middle of its body, which is where a laser has to go. */
  double bodyY() {
    return placeY() - kind.radius() * 0.8;
  }

  /**
   * @param fast whether the turbo of its attacker runs
   */
  Alien moved(boolean fast) {
    double step = (fast ? 2 : 1) * kind.pace() / AlienAlarmRules.TICKS_PER_SECOND / distance();
    return new Alien(
        id, kind, colour, pathX + toMiddleX() * step, pathY + toMiddleY() * step, health, age + 1);
  }

  Alien hit() {
    return new Alien(id, kind, colour, pathX, pathY, health - 1, age);
  }

  boolean gone() {
    return health <= 0;
  }

  boolean arrived() {
    return nearness() < 1;
  }

  /** How far it is from the middle, where 1 is the edge of the station. */
  private double nearness() {
    return Math.hypot(
        toMiddleX() / AlienAlarmRules.STATION_RADIUS_X,
        toMiddleY() / AlienAlarmRules.STATION_RADIUS_Y);
  }

  /** A ghost that nobody has hit yet and that is still far from the station. */
  boolean hidden() {
    return kind == AlienKind.GEIST
        && health == kind.health()
        && nearness() > AlienAlarmRules.GHOST_SEEN;
  }

  boolean lays() {
    return kind == AlienKind.KOENIGIN && age > 0 && age % AlienAlarmRules.LAYING_TICKS == 0;
  }
}

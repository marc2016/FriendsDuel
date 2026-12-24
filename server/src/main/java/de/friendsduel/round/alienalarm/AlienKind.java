package de.friendsduel.round.alienalarm;

/** The kinds of aliens. The numbers are estimates until a test evening has tuned them. */
public enum AlienKind {
  /** Fast, and gone after a short hit. */
  KRABBLER(5, 34, 3, 4, 11),
  /** Splits into two drops. */
  GLIBBER(10, 21, 7, 8, 13),
  /** Flies in a zigzag. */
  FLITZER(12, 36, 5, 8, 14),
  /** Slow and tough. */
  BROCKEN(25, 14, 24, 20, 18),
  /** Almost invisible until it is close to the station. */
  GEIST(14, 26, 5, 9, 12),
  /** Slow, and lays a Krabbler every few seconds. */
  KOENIGIN(35, 11, 26, 15, 17),
  /** Half a Glibber; nobody can send it by itself. */
  TROPFEN(0, 28, 2, 3, 9);

  private final int price;
  private final double pace;
  private final int health;
  private final int damage;
  private final int radius;

  AlienKind(int price, double pace, int health, int damage, int radius) {
    this.price = price;
    this.pace = pace;
    this.health = health;
    this.damage = damage;
    this.radius = radius;
  }

  int price() {
    return price;
  }

  /** Pixels of the field in a second. */
  double pace() {
    return pace;
  }

  /** How many ticks a laser has to hit it. */
  int health() {
    return health;
  }

  /** What it takes from the station when it arrives. */
  int damage() {
    return damage;
  }

  /** How far from its middle a laser still hits. */
  int radius() {
    return radius;
  }

  boolean canBeSent() {
    return price > 0;
  }
}

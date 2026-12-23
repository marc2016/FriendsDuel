package de.friendsduel.round.stackingtower;

/**
 * Where a swinging brick stands after a duration: it runs back and forth between 0 and the field
 * minus its width at a speed that grows with the tower, odd bricks starting left, even ones right.
 * The devices draw the same formula in {@code swing.ts}.
 */
final class Swing {

  private Swing() {}

  /** Units a second over a tower of this height. */
  static int speed(int height) {
    return Math.min(
        StackingTowerRules.BASE_SPEED + StackingTowerRules.SPEED_PER_BRICK * height,
        StackingTowerRules.TOP_SPEED);
  }

  /** The exact place of the left edge. */
  static double exact(long durationMillis, int width, int height, int number) {
    int room = StackingTowerRules.FIELD - width;
    if (room <= 0) {
      return 0;
    }
    double travelled = speed(height) * durationMillis / 1000.0;
    double q = travelled % (2.0 * room);
    double x = q <= room ? q : 2.0 * room - q;
    return number % 2 == 0 ? room - x : x;
  }

  /** The place that counts: rounded to a whole unit, halves up. */
  static int position(long durationMillis, int width, int height, int number) {
    return (int) Math.floor(exact(durationMillis, width, height, number) + 0.5);
  }
}

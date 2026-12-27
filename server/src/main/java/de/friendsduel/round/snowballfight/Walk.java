package de.friendsduel.round.snowballfight;

/**
 * Where a player is and where the player goes. A walk changes only when its direction does, so that
 * every device works out the place at a moment itself, the same way as
 * web/src/rounds/snowballFight/game/field.ts does.
 *
 * @param x along the field at the time {@code since}
 * @param z across the field at that time
 * @param speedX in metres per second
 * @param speedZ in metres per second
 * @param leftSide on which side the player has to stay
 */
public record Walk(double x, double z, double speedX, double speedZ, int since, boolean leftSide) {

  static Walk standing(double x, double z, boolean leftSide) {
    return new Walk(x, z, 0, 0, 0, leftSide);
  }

  boolean isStanding() {
    return speedX == 0 && speedZ == 0;
  }

  double xAt(int time) {
    double fromEdge = moved(leftSide ? x : SnowballFightRules.LENGTH - x, leftSide ? 1 : -1, time);
    double within =
        Math.clamp(
            fromEdge, SnowballFightRules.NEAREST_TO_EDGE, SnowballFightRules.FARTHEST_FROM_EDGE);
    return leftSide ? within : SnowballFightRules.LENGTH - within;
  }

  private double moved(double fromEdge, int direction, int time) {
    return fromEdge + direction * speedX * secondsUntil(time);
  }

  double zAt(int time) {
    return Math.clamp(
        z + speedZ * secondsUntil(time),
        SnowballFightRules.BESIDE,
        SnowballFightRules.WIDTH - SnowballFightRules.BESIDE);
  }

  private double secondsUntil(int time) {
    return Math.max(0, time - since) / 1000.0;
  }

  Walk stoppedAt(int time) {
    return new Walk(xAt(time), zAt(time), 0, 0, time, leftSide);
  }

  /**
   * @param degrees 0 to the right, 90 to the front
   */
  Walk turnedAt(int time, int degrees) {
    double angle = Math.toRadians(degrees);
    return new Walk(
        xAt(time),
        zAt(time),
        Math.cos(angle) * SnowballFightRules.WALKING_SPEED,
        Math.sin(angle) * SnowballFightRules.WALKING_SPEED,
        time,
        leftSide);
  }
}

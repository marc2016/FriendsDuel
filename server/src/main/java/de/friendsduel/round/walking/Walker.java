package de.friendsduel.round.walking;

/**
 * Where a walker stands. The web computes the same steps ahead of the server's answer
 * (web/src/rounds/moving/steps.ts), so every calculation here has to stay the same as there; the
 * walks in world/walks.json check both.
 */
public record Walker(double x, double y) {

  public static final double STEP = 6;
  public static final int FULL_SPEED = 100;
  public static final int HALF_WIDTH = 7;
  public static final int DEPTH = 6;

  /**
   * One step in a direction whose parts lie between -100 and 100; slower for a shorter one.
   *
   * @param pace the part of the full speed, less than 1 in a costume
   */
  public Walker step(int directionX, int directionY, double pace, WorldMap map) {
    double length = Math.sqrt((double) directionX * directionX + (double) directionY * directionY);
    double scale = STEP * pace / Math.max(FULL_SPEED, length);
    double nextX = sideways(x + directionX * scale, directionX, map);
    return new Walker(nextX, upOrDown(nextX, y + directionY * scale, directionY, map));
  }

  /** The place in whole pixels. */
  public WorldPlace place() {
    return new WorldPlace(Math.toIntExact(Math.round(x)), Math.toIntExact(Math.round(y)));
  }

  private double sideways(double wanted, int direction, WorldMap map) {
    double next = wanted;
    for (WorldMap.Block block : map.blocks()) {
      if (overlaps(next, y, block)) {
        next =
            direction > 0
                ? (double) block.x() - HALF_WIDTH
                : (double) block.x() + block.width() + HALF_WIDTH;
      }
    }
    return Math.clamp(
        next,
        (double) map.edge().left() + HALF_WIDTH,
        (double) map.width() - map.edge().right() - HALF_WIDTH);
  }

  private static double upOrDown(double x, double wanted, int direction, WorldMap map) {
    double next = wanted;
    for (WorldMap.Block block : map.blocks()) {
      if (overlaps(x, next, block)) {
        next = direction > 0 ? block.y() : (double) block.y() + block.height() + DEPTH;
      }
    }
    return Math.clamp(
        next, (double) map.edge().top() + DEPTH, (double) map.height() - map.edge().bottom());
  }

  private static boolean overlaps(double x, double y, WorldMap.Block block) {
    return x + HALF_WIDTH > block.x()
        && x - HALF_WIDTH < block.x() + block.width()
        && y > block.y()
        && y - DEPTH < block.y() + block.height();
  }
}

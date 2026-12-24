package de.friendsduel.round.museumnight;

import de.friendsduel.round.walking.WorldMap.Block;

/**
 * The light of a camera or a torch on the floor. The web draws the same light a little narrower
 * (web/src/rounds/museumNight/game/light.ts), so that nobody appears outside of what it shows.
 *
 * @param angle where it shines, in radians clockwise from the right
 * @param glow how far it also shines to all sides
 */
record Light(double x, double y, double angle, double reach, double halfAngle, double glow) {

  private static final double CAMERA_REACH = 196;
  private static final double CAMERA_HALF_ANGLE = 0.38;
  private static final double TORCH_HALF_ANGLE = 0.5;
  private static final double TORCH_GLOW = 22;

  static Light of(Camera camera) {
    Museum.Mount mount = camera.mount();
    return new Light(mount.x(), mount.y(), camera.angle(), CAMERA_REACH, CAMERA_HALF_ANGLE, 0);
  }

  static Light of(Figure guard, int guards) {
    return new Light(
        guard.walker().x(),
        guard.walker().y(),
        Math.atan2(guard.lookY(), guard.lookX()),
        MuseumNightRules.torchReach(guards),
        TORCH_HALF_ANGLE,
        TORCH_GLOW);
  }

  boolean reaches(Figure figure) {
    return reaches(figure.walker().x(), figure.walker().y());
  }

  /** An empty place on the wall shows from the floor in front of it. */
  boolean reaches(Museum.Hook hook) {
    return reaches(hook.x(), hook.y() + 8.0);
  }

  boolean reaches(double toX, double toY) {
    double byX = toX - x;
    double byY = toY - y;
    double distance = Math.hypot(byX, byY);
    if (distance > reach) {
      return false;
    }
    if (distance > glow) {
      double turned = Math.atan2(byY, byX) - angle;
      if (Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned))) > halfAngle) {
        return false;
      }
    }
    return Museum.OPAQUE.stream().noneMatch(block -> isBetween(block, byX, byY));
  }

  /** Whether the straight way to there crosses the block. */
  private boolean isBetween(Block block, double byX, double byY) {
    double from = 0;
    double to = 1;
    double[][] sides = {
      {x, byX, block.x(), (double) block.x() + block.width()},
      {y, byY, block.y(), (double) block.y() + block.height()}
    };
    for (double[] side : sides) {
      double start = side[0];
      double way = side[1];
      if (way == 0) {
        if (start <= side[2] || start >= side[3]) {
          return false;
        }
        continue;
      }
      double one = (side[2] - start) / way;
      double other = (side[3] - start) / way;
      from = Math.max(from, Math.min(one, other));
      to = Math.min(to, Math.max(one, other));
    }
    return from < to;
  }
}

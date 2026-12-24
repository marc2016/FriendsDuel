package de.friendsduel.round.hideandseek;

/**
 * What the torch of a seeker lights: a little around the figure and a cone ahead. The web draws the
 * same light (web/src/rounds/hideAndSeek/world/darkness.ts), including its soft rim, so that
 * nothing appears only after the light has reached it.
 */
final class Torch {

  private static final double HEIGHT = 20;
  private static final double GLOW = 34 + 18;
  private static final double REACH = 142 + 22;
  private static final double HALF_ANGLE = 0.42 + 0.14;
  private static final double MIDDLE_OF_A_THING = 14;

  private Torch() {}

  static boolean lights(Figure seeker, int tick, double x, double y) {
    if (!seeker.hasLight(tick)) {
      return false;
    }
    double byX = x - seeker.walker().x();
    double byY = y - MIDDLE_OF_A_THING - (seeker.walker().y() - HEIGHT);
    double distance = Math.sqrt(byX * byX + byY * byY);
    if (distance < GLOW) {
      return true;
    }
    double turned = Math.atan2(byY, byX) - Math.atan2(seeker.lookY(), seeker.lookX());
    double off = Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned)));
    return distance < REACH && off < HALF_ANGLE;
  }
}

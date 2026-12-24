package de.friendsduel.round.museumnight;

/**
 * A camera on the wall.
 *
 * @param number its place in the building, from 0
 * @param offset how far it is turned from its middle, in degrees
 * @param sweeping the direction it turns to on its own, 1 or -1
 */
record Camera(int number, double offset, int sweeping) {

  static Camera at(int number) {
    return new Camera(number, 0, number % 2 == 0 ? 1 : -1);
  }

  Museum.Mount mount() {
    return Museum.MUSEUM.cameras().get(number);
  }

  /** Where it looks, in radians clockwise from the right. */
  double angle() {
    return Math.toRadians(mount().angle() + offset);
  }

  Camera turned(int direction) {
    return new Camera(
        number, within(offset + direction * MuseumNightRules.TURN_PER_TICK), sweeping);
  }

  /** Swings to and fro on its own. */
  Camera swept() {
    double next = within(offset + sweeping * MuseumNightRules.SWEEP_PER_TICK);
    boolean turnsBack = Math.abs(next) == MuseumNightRules.CAMERA_SWING;
    return new Camera(number, next, turnsBack ? -(int) Math.signum(next) : sweeping);
  }

  private static double within(double degrees) {
    return Math.clamp(
        degrees, -MuseumNightRules.CAMERA_SWING, (double) MuseumNightRules.CAMERA_SWING);
  }
}

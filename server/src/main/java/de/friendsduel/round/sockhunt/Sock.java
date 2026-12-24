package de.friendsduel.round.sockhunt;

/**
 * A sock and its whole flight. Every device works out from it where the sock is at a moment, the
 * same way as web/src/rounds/sockHunt/game/yard.ts does.
 *
 * @param dotted whether it has dots instead of stripes, so that a pair is not only told by colour
 * @param start when it comes into the yard, in milliseconds since the hunt began
 * @param millis how long it flies across
 * @param y the middle of its flight
 * @param swing how far it goes up and down
 * @param waves how often it does so on its way
 */
public record Sock(
    int id,
    SockColour colour,
    boolean dotted,
    SockDistance distance,
    int start,
    int millis,
    boolean leftwards,
    double y,
    double swing,
    double waves) {

  /** The place of the middle of a sock. */
  record Place(double x, double y) {}

  boolean isGolden() {
    return colour == SockColour.GOLD;
  }

  int points() {
    return isGolden() ? SockHuntRules.GOLD_POINTS : distance.points();
  }

  boolean fliesAt(int time) {
    return time >= start && time <= start + millis;
  }

  Place at(int time) {
    double part = (time - start) / (double) millis;
    double way = part * (SockHuntRules.WIDTH + 2 * SockHuntRules.OUTSIDE) - SockHuntRules.OUTSIDE;
    return new Place(
        leftwards ? SockHuntRules.WIDTH - way : way,
        y + swing * Math.sin(2 * Math.PI * waves * part));
  }

  boolean isHitAt(int time, double hitX, double hitY) {
    Place place = at(time);
    return fliesAt(time)
        && Math.abs(hitX - place.x())
            <= SockHuntRules.HALF_SOCK_WIDTH * distance.scale() + SockHuntRules.NEAR_MISS
        && Math.abs(hitY - place.y())
            <= SockHuntRules.HALF_SOCK_HEIGHT * distance.scale() + SockHuntRules.NEAR_MISS;
  }

  boolean looksLike(Sock other) {
    return colour == other.colour && dotted == other.dotted;
  }
}

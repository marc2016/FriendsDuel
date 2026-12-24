package de.friendsduel.round.pixelrace;

import java.util.ArrayList;
import java.util.List;

/**
 * Where a car is and how it moves. The devices compute the same ahead of the server
 * (web/src/rounds/pixelRace/race/car.ts), so every calculation here has to stay the same as there;
 * the rides in racing/rides.json check both.
 *
 * @param heading in radians, clockwise from the right
 * @param speed in pixels of the field per second
 * @param turn how fast the heading changes, in radians per second
 * @param progress how far it has come, in points of the {@link Road}; below zero before the line
 */
record Car(double x, double y, double heading, double speed, double turn, double progress) {

  static final double TOP_SPEED = 78;
  static final double RADIUS = 7;
  static final int FIELD_WIDTH = 480;
  static final int FIELD_HEIGHT = 360;

  private static final double SECONDS = 0.05;
  private static final double TURBO = 1.5;
  private static final double BESIDE_THE_ROAD = 0.45;
  private static final double SLIPPING = 0.7;
  private static final double SPEEDING_UP = 90;
  private static final double SLOWING_DOWN = 200;
  private static final double FULL_TURN = 2.9;
  private static final double TURN_CHANGE = 1;
  private static final double KERB = 3;
  private static final double EDGE = 8;

  /** Below this speed a car turns more slowly, and a standing one not at all. */
  private static final double FULL_TURN_SPEED = 30;

  /** What influences a car in a tick. */
  record Drive(int steer, boolean turbo, boolean slips, boolean spins) {}

  static Car onRoad(Road road, double progress, double beside) {
    Spot spot = road.beside(progress, beside);
    return new Car(spot.x(), spot.y(), road.headingAt(progress), 0, 0, progress);
  }

  Car step(Drive drive, Road road) {
    double wantedTurn = drive.slips() || drive.spins() ? 0 : drive.steer() * FULL_TURN;
    double nextTurn = turn + Math.clamp(wantedTurn - turn, -TURN_CHANGE, TURN_CHANGE);
    double nextHeading = heading + nextTurn * SECONDS * Math.min(1, speed / FULL_TURN_SPEED);
    boolean beside = road.nearest(x, y, progress).distance() > Road.HALF_WIDTH + KERB;
    double top =
        drive.spins()
            ? 0
            : TOP_SPEED
                * (drive.turbo() ? TURBO : 1)
                * (drive.slips() ? SLIPPING : 1)
                * (beside ? BESIDE_THE_ROAD : 1);
    double nextSpeed =
        speed + Math.clamp(top - speed, -SLOWING_DOWN * SECONDS, SPEEDING_UP * SECONDS);
    double nextX =
        Math.clamp(x + Math.cos(nextHeading) * nextSpeed * SECONDS, EDGE, FIELD_WIDTH - EDGE);
    double nextY =
        Math.clamp(y + Math.sin(nextHeading) * nextSpeed * SECONDS, EDGE, FIELD_HEIGHT - EDGE);
    return new Car(
        nextX,
        nextY,
        nextHeading,
        nextSpeed,
        nextTurn,
        road.nearest(nextX, nextY, progress).progress());
  }

  private Car movedBy(double byX, double byY) {
    return new Car(x + byX, y + byY, heading, speed, turn, progress);
  }

  /** Cars that touch push each other apart, each one half of the way. */
  static List<Car> pushedApart(List<Car> cars) {
    List<Car> pushed = new ArrayList<>(cars);
    for (int one = 0; one < pushed.size(); one++) {
      for (int two = one + 1; two < pushed.size(); two++) {
        Car first = pushed.get(one);
        Car second = pushed.get(two);
        double byX = second.x - first.x;
        double byY = second.y - first.y;
        double distance = Math.sqrt(byX * byX + byY * byY);
        if (distance < 2 * RADIUS) {
          double half = (2 * RADIUS - distance) / 2;
          double partX = distance == 0 ? 1 : byX / distance;
          double partY = distance == 0 ? 0 : byY / distance;
          pushed.set(one, first.movedBy(-partX * half, -partY * half));
          pushed.set(two, second.movedBy(partX * half, partY * half));
        }
      }
    }
    return pushed;
  }
}

package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * One player's snake.
 *
 * @param trail where the head was in the last ticks, the newest place first; empty while it waits
 * @param heading where it goes, in radians, clockwise from the right
 * @param wanted where the player wants to go, in degrees
 * @param length the length that counts; the body grows to it by and by
 * @param waiting the ticks until it appears again after a crash, 0 while it is in the arena
 * @param planned steering that counts only from a later tick on
 * @param steeredFor the tick named by the last steering
 * @param margin how many ticks before its time the last steering came; negative if it came late
 */
record Snake(
    Nickname player,
    List<Spot> trail,
    double heading,
    int wanted,
    int length,
    int waiting,
    List<Steering> planned,
    int steeredFor,
    int margin) {

  /** A new snake that goes straight ahead from its start place. */
  static Snake at(StartPlace place, Nickname player) {
    return new Snake(
        player,
        place.trail(),
        place.heading(),
        degrees(place.heading()),
        PixelSnakesRules.START_LENGTH,
        0,
        List.of(),
        0,
        0);
  }

  private static int degrees(double heading) {
    return Math.floorMod((int) Math.round(Math.toDegrees(heading)), 360);
  }

  boolean inArena() {
    return waiting == 0;
  }

  Spot head() {
    return trail.getFirst();
  }

  Snake steered(Steering steering, int now) {
    Steering believed =
        new Steering(
            Math.min(steering.tick(), now + PixelSnakesRules.MOST_AHEAD), steering.angle());
    return new Snake(
        player,
        trail,
        heading,
        wanted,
        length,
        waiting,
        Stream.concat(planned.stream(), Stream.of(believed)).toList(),
        steering.tick(),
        Math.clamp((long) steering.tick() - now, -99, 99));
  }

  /** Takes the steering that counts in this tick. */
  Snake steeringAt(int tick) {
    int next =
        planned.stream()
            .filter(steering -> steering.tick() <= tick)
            .reduce((earlier, later) -> later)
            .map(Steering::angle)
            .orElse(wanted);
    return new Snake(
        player,
        trail,
        heading,
        next,
        length,
        waiting,
        planned.stream().filter(steering -> steering.tick() > tick).toList(),
        steeredFor,
        margin);
  }

  /** One tick on: it turns towards the wanted direction, but not at once. */
  Snake moved() {
    double next = turned(heading, wanted);
    Spot head = head().towards(next, PixelSnakesRules.WAY_PER_TICK);
    int most = length * PixelSnakesRules.TICKS_PER_LENGTH;
    List<Spot> places = new ArrayList<>(most);
    places.add(head);
    places.addAll(trail.subList(0, Math.min(trail.size(), most - 1)));
    return new Snake(
        player, List.copyOf(places), next, wanted, length, waiting, planned, steeredFor, margin);
  }

  /** The heading a tick later, rounded to thousandths as the devices get it. */
  static double turned(double heading, int wanted) {
    double off = Math.toRadians(wanted) - heading;
    double left = Math.atan2(Math.sin(off), Math.cos(off));
    double next =
        heading + Math.clamp(left, -PixelSnakesRules.TURN_PER_TICK, PixelSnakesRules.TURN_PER_TICK);
    return Math.round(Math.atan2(Math.sin(next), Math.cos(next)) * 1000) / 1000.0;
  }

  Snake longer(int coins) {
    return new Snake(
        player, trail, heading, wanted, length + coins, waiting, planned, steeredFor, margin);
  }

  /** Out of the arena for so many ticks; it counts with the start length meanwhile. */
  Snake waiting(int ticks) {
    return new Snake(
        player,
        List.of(),
        heading,
        wanted,
        PixelSnakesRules.START_LENGTH,
        ticks,
        planned,
        steeredFor,
        margin);
  }

  /** Back in the arena, straight ahead until the player steers again. */
  Snake backAt(StartPlace place) {
    return new Snake(
        player,
        place.trail(),
        place.heading(),
        degrees(place.heading()),
        PixelSnakesRules.START_LENGTH,
        0,
        planned,
        steeredFor,
        margin);
  }

  /** Where the head and the body of a snake lie that came straight to this place. */
  record StartPlace(Spot head, double heading) {

    List<Spot> trail() {
      return IntStream.range(0, PixelSnakesRules.START_LENGTH * PixelSnakesRules.TICKS_PER_LENGTH)
          .mapToObj(tick -> head.towards(heading + Math.PI, tick * PixelSnakesRules.WAY_PER_TICK))
          .toList();
    }
  }
}

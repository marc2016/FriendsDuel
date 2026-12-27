package de.friendsduel.round.snowballfight;

import java.util.ArrayList;
import java.util.List;
import java.util.random.RandomGenerator;

/**
 * A balloon that carries a giant snowball up between the teams.
 *
 * @param start when it rises, in milliseconds since the fight began
 * @param caught whether somebody already hit it
 */
public record GiantBalloon(int id, double x, double z, int start, boolean caught) {

  private static final double AROUND_THE_MIDDLE = 1;
  private static final double FROM_THE_SIDES = 2.5;

  static List<GiantBalloon> of(RandomGenerator random, int seconds) {
    List<GiantBalloon> balloons = new ArrayList<>();
    double middle = SnowballFightRules.LENGTH / 2;
    int last = seconds * 1000 - SnowballFightRules.BALLOON_MILLIS;
    for (int start = SnowballFightRules.FIRST_BALLOON;
        start <= last;
        start += SnowballFightRules.BALLOON_EVERY) {
      balloons.add(
          new GiantBalloon(
              balloons.size(),
              random.nextDouble(middle - AROUND_THE_MIDDLE, middle + AROUND_THE_MIDDLE),
              random.nextDouble(FROM_THE_SIDES, SnowballFightRules.WIDTH - FROM_THE_SIDES),
              start,
              false));
    }
    return List.copyOf(balloons);
  }

  /** The middle of the giant snowball above the ground. */
  double heightAt(int time) {
    return SnowballFightRules.BALLOON_TO * (time - start) / SnowballFightRules.BALLOON_MILLIS;
  }

  boolean isHitBy(Snowball ball, Snowball.Place place, int time) {
    double height = place.height() - heightAt(time);
    return !caught
        && time >= start
        && time <= start + SnowballFightRules.BALLOON_MILLIS
        && Math.hypot(Math.hypot(place.x() - x, place.z() - z), height)
            <= SnowballFightRules.BALLOON_RADIUS + ball.kind().radius();
  }

  GiantBalloon taken() {
    return new GiantBalloon(id, x, z, start, true);
  }
}

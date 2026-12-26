package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

/**
 * A snowball on its way: a throw as physics has it, without the air. Every device works out from it
 * where the ball is at a moment, the same way as web/src/rounds/snowballFight/game/field.ts does.
 * All times are in milliseconds since the fight began, all speeds in metres per second.
 *
 * @param nickname who threw it
 * @param x along the field, from the left
 * @param z across the field, from the back
 * @param height above the ground
 * @param fallsApartAt when it falls apart, unless something stops it before; missing if it holds
 */
public record Snowball(
    int id,
    String nickname,
    Team team,
    SnowballKind kind,
    int thrownAt,
    double x,
    double z,
    double height,
    double speedX,
    double speedZ,
    double speedUp,
    @Nullable Integer fallsApartAt) {

  record Place(double x, double z, double height) {}

  Place at(int time) {
    double seconds = (time - thrownAt) / 1000.0;
    return new Place(
        x + speedX * seconds,
        z + speedZ * seconds,
        height + speedUp * seconds - SnowballFightRules.GRAVITY / 2 * seconds * seconds);
  }

  /** How long a ball flies until it reaches the ground, in milliseconds. */
  static int flightMillis(double height, double speedUp) {
    double g = SnowballFightRules.GRAVITY;
    double seconds = (speedUp + Math.sqrt(speedUp * speedUp + 2 * g * height)) / g;
    return (int) (seconds * 1000);
  }
}

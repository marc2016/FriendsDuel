package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Team;
import java.time.Duration;
import java.time.Instant;

/** The fixed values of the alien alarm in one place, except for those of each {@link AlienKind}. */
final class AlienAlarmRules {

  static final int TICKS_PER_SECOND = 10;
  static final int HALVES = 2;

  /** The field in pixels, the same as in web/src/rounds/alienAlarm/game/field.ts. */
  static final int WIDTH = 480;

  static final int HEIGHT = 360;
  static final int EDGE = 2 * (WIDTH + HEIGHT);
  static final int MIDDLE_X = 240;
  static final int MIDDLE_Y = 184;

  /** An alien that comes this close has reached the station. */
  static final double STATION_RADIUS_X = 88;

  static final double STATION_RADIUS_Y = 64;

  /** A gate glows this long before its alien comes out. */
  static final int GATE_TICKS = TICKS_PER_SECOND;

  static final int LASER_REACH = 160;
  static final int LASER_HEIGHT = 17;

  static final int MOST_HEAT = 100;
  static final int HEAT_PER_TICK = 3;
  static final int COOLING_PER_TICK = 5;

  /** An overheated laser works again once it has cooled down to this. */
  static final int COOL_AGAIN = 30;

  static final double START_ENERGY = 15;
  static final double MOST_ENERGY = 40;

  /**
   * What all attackers together get in a second. A lone defender cannot watch every side, and in a
   * large team they stand in each other's way, so both count for less. Tuned with bots, so that
   * about half of the station is left.
   */
  static double energyPerSecond(int defenders) {
    return Math.min(8 * defenders - 3, 6 * defenders + 3);
  }

  /** What the station holds for each defender. */
  static final int HULL_PER_DEFENDER = 100;

  /** Each time the station has lost such a part, a shock wave blows the aliens away. */
  static final int SHOCK_PARTS = 4;

  static final int MOST_ALIENS = 60;

  /** So often a queen lays a Krabbler. */
  static final int LAYING_TICKS = 25;

  /** A ghost shows itself once it is this near, where 1 is the edge of the station. */
  static final double GHOST_SEEN = 1.5;

  static final int TURBO_TICKS = 3 * TICKS_PER_SECOND;
  static final int JAM_TICKS = 3 * TICKS_PER_SECOND;

  /** After a jam a laser is safe from the next one for this long. */
  static final int SAFE_TICKS = 5 * TICKS_PER_SECOND;

  static final Duration READY = Duration.ofSeconds(5);
  static final Duration RESULT = Duration.ofSeconds(7);

  private AlienAlarmRules() {}

  static Instant tickAfter(Instant start, int tick) {
    return start.plusMillis(tick * 1000L / TICKS_PER_SECOND);
  }

  static Team otherThan(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }
}

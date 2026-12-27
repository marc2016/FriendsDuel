package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Team;
import java.time.Duration;
import java.time.Instant;

/**
 * The fixed values of the snowball fight in one place, except for those of {@link SnowballKind}.
 * Lengths are in metres, and the ones the devices need are the same in
 * web/src/rounds/snowballFight/game/field.ts.
 */
final class SnowballFightRules {

  /** The field is as large as a tennis court; the teams face each other along its length. */
  static final double LENGTH = 24;

  static final double WIDTH = 11;

  /** The team on the left; its scoreboard hangs on the left of the television too. */
  static final Team LEFT = Team.RED;

  /** Where the players stand in the beginning, from the edge of their side. */
  static final double START = 5;

  /** Where players may walk: from the edge of their side, and from the edges beside them. */
  static final double NEAREST_TO_EDGE = 0.8;

  static final double FARTHEST_FROM_EDGE = 8.2;
  static final double BESIDE = 0.6;

  /** Very slow on purpose, in metres per second. */
  static final double WALKING_SPEED = 0.5;

  static final double HALF_FIGURE = 0.35;
  static final double FIGURE_HEIGHT = 1.8;
  static final double DUCKED_HEIGHT = 0.9;

  /** The snow walls in front of each team. */
  static final int WALLS = 3;

  static final double WALL_FROM_EDGE = 9.2;
  static final double HALF_WALL_LENGTH = 1.1;
  static final double HALF_WALL_THICKNESS = 0.3;
  static final double WALL_HEIGHT = 1;
  static final int FULL_WALL = 10;

  /** Where a ball leaves the hand. */
  static final double HAND_HEIGHT = 1.6;

  /** What pulls a ball down, in metres per second and second. */
  static final double GRAVITY = 9.81;

  /** In metres per second. */
  static final double SLOWEST = 5;

  static final double FASTEST = 18;

  /** The power of a throw goes from 0 to this. */
  static final int FULL_POWER = 1000;

  /** Angles are in tenths of a degree. */
  static final int LOWEST_RISE = 0;

  static final int HIGHEST_RISE = 750;
  static final int MOST_ASIDE = 750;

  static final int FIRST_BALLS = 3;
  static final int MOST_BALLS = 3;
  static final int LARGEST = 5;

  /** A ball grows by one size each time this passes. */
  static final int FORM_MILLIS = 600;

  /** Nobody can be hit again for so long after thawing. */
  static final int SAFE_MILLIS = 1200;

  static final int FIRST_BALLOON = 12_000;
  static final int BALLOON_EVERY = 22_000;
  static final int BALLOON_MILLIS = 9000;
  static final double BALLOON_TO = 7;
  static final double BALLOON_RADIUS = 0.7;

  /** A command may reach the server this long after it was given on the device. */
  static final int LATEST_MILLIS = 500;

  static final Duration READY = Duration.ofSeconds(5);
  static final Duration RESULT = Duration.ofSeconds(10);
  static final int TICK_MILLIS = 50;

  /** The way of a ball is checked at every such step. */
  static final int STEP_MILLIS = 10;

  static Instant tickAfter(Instant start, int ticks) {
    return start.plusMillis((long) ticks * TICK_MILLIS);
  }

  private SnowballFightRules() {}
}

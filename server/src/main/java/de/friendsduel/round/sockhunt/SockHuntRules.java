package de.friendsduel.round.sockhunt;

import java.time.Duration;
import java.time.Instant;

/** The fixed values of the sock hunt in one place, except for those of {@link SockDistance}. */
final class SockHuntRules {

  /** The yard in pixels, the same as in web/src/rounds/sockHunt/game/yard.ts. */
  static final int WIDTH = 480;

  static final int HEIGHT = 360;

  /** So far outside the yard a flight begins and ends. */
  static final int OUTSIDE = 40;

  static final double HALF_SOCK_WIDTH = 9;
  static final double HALF_SOCK_HEIGHT = 8.5;

  /** A throw this close beside a sock still counts. */
  static final double NEAR_MISS = 5;

  static final int GOLD_POINTS = 5;
  static final int PAIR_POINTS = 3;
  static final int CAT_POINTS = -3;

  /** The sleeping cat: the middle of its head above the basket and half its size. */
  static final int CAT_X = 420;

  static final int CAT_Y = 303;
  static final int HALF_CAT_WIDTH = 14;
  static final int HALF_CAT_HEIGHT = 10;

  /** Once woken up, the cat costs no more points for so long. */
  static final int CAT_AWAKE_MILLIS = 3000;

  static final int PEGS = 5;
  static final int RELOAD_MILLIS = 1000;

  /** A throw may reach the server this long after it was made on the device. */
  static final int LATEST_MILLIS = 1000;

  static final Duration READY = Duration.ofSeconds(5);
  static final Duration RESULT = Duration.ofSeconds(10);
  static final int TICK_MILLIS = 100;

  static Instant tickAfter(Instant start, int ticks) {
    return start.plusMillis((long) ticks * TICK_MILLIS);
  }

  private SockHuntRules() {}
}

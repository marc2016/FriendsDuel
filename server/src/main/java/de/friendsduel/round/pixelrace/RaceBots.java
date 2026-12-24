package de.friendsduel.round.pixelrace;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import java.util.Optional;

/**
 * How bots drive: along the middle line towards a point a little ahead. The weaker the bot, the
 * further it strays from the line and the later it corrects itself.
 */
final class RaceBots {

  /** The point a bot steers for, in points of the road ahead. */
  private static final double AHEAD = 4;

  /** A bot strays anew after this many points of the road. */
  private static final int STRAY_EVERY = 18;

  /** So far a bot with a spread of 1 strays from the middle line, in pixels. */
  private static final double STRAYS = 160;

  /** A medium bot steers at most every so many ticks. */
  private static final double REACTION_TICKS = 5;

  /** A bot does not correct a smaller angle, in radians. */
  private static final double GOOD_ENOUGH = 0.12;

  private static final double SEES_TRAPS = 70;
  private static final double AVOIDS_BY = 17;

  private RaceBots() {}

  static Optional<BotMove> next(PixelRace race, Racer bot, BotLevel level) {
    if (!bot.isRacing()) {
      return Optional.empty();
    }
    if (wantsToUse(race, bot, level)) {
      return Optional.of(BotMove.suggest("use", race.now()));
    }
    int reaction = (int) Math.max(1, Math.round(REACTION_TICKS * level.slowness()));
    int wanted = steering(race, bot, level);
    return bot.waiting().isEmpty()
            && wanted != bot.steer()
            && race.tick() >= bot.steeredFor() + reaction
        ? Optional.of(BotMove.suggest("steer " + race.tick() + " " + wanted, race.now()))
        : Optional.empty();
  }

  private static int steering(PixelRace race, Racer bot, BotLevel level) {
    Car car = bot.car();
    Spot target = race.road().beside(car.progress() + AHEAD, lane(race, bot, level));
    double wanted = Math.atan2(target.y() - car.y(), target.x() - car.x());
    double off = wanted - car.heading() - car.turn() * 0.1;
    double turn = Math.atan2(Math.sin(off), Math.cos(off));
    return Math.abs(turn) < GOOD_ENOUGH ? 0 : (int) Math.signum(turn);
  }

  private static double lane(PixelRace race, Racer bot, BotLevel level) {
    Car car = bot.car();
    int part = (int) Math.floor(car.progress() / STRAY_EVERY);
    BotDice dice = BotDice.of(level, bot.player().value(), race.seed(), part);
    double lane = (dice.fraction() * 2 - 1) * STRAYS * level.spread();
    for (Trap trap : race.traps()) {
      Road.Place place = race.road().nearest(trap.x(), trap.y(), car.progress() + AHEAD);
      boolean near =
          place.progress() > car.progress()
              && place.distance() < Road.HALF_WIDTH
              && new Spot(trap.x(), trap.y()).distanceTo(car.x(), car.y()) < SEES_TRAPS;
      if (near && BotDice.of(level, bot.player().value(), race.seed(), trap.id()).hits()) {
        Spot right = race.road().beside(place.progress(), Road.HALF_WIDTH);
        boolean liesRight = right.distanceTo(trap.x(), trap.y()) < Road.HALF_WIDTH;
        lane = liesRight ? -AVOIDS_BY : AVOIDS_BY;
      }
    }
    return lane;
  }

  /** After a while, and a turbo only on a straight part of the road. */
  private static boolean wantsToUse(PixelRace race, Racer bot, BotLevel level) {
    if (bot.extra() == null) {
      return false;
    }
    BotDice dice = BotDice.of(level, bot.player().value(), race.seed(), bot.extraSince());
    double patience = RaceRules.TICKS_PER_SECOND * (0.5 + 4 * dice.fraction()) * level.slowness();
    if (race.tick() < bot.extraSince() + patience) {
      return false;
    }
    double bend =
        race.road().headingAt(bot.car().progress() + 10)
            - race.road().headingAt(bot.car().progress());
    return bot.extra() != Extra.TURBO || Math.cos(bend) > 0.9;
  }
}

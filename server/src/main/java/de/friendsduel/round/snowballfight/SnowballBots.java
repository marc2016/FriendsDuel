package de.friendsduel.round.snowballfight;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.TimeLimit;
import java.util.List;
import java.util.Optional;

/** How bots fight: they lob what they have at somebody, form new balls and walk a little. */
final class SnowballBots {

  /** So long a medium bot takes to aim. */
  private static final int AIM_MILLIS = 1300;

  private static final int NEXT_MILLIS = 300;
  private static final int LEAST_WALK_MILLIS = 700;

  /** What bots form, the usual sizes more often. */
  private static final int[] FORMED = {1, 2, 2, 3, 3, 4, 5};

  private static final double FORMS = 0.4;
  private static final double WALKS = 0.3;

  /** The angle of a bot's throw above the ground, in tenths of a degree. */
  private static final int LEAST_RISE = 300;

  private static final int MORE_RISE = 200;

  /** A throw that misses goes this part too far or not far enough, or more. */
  private static final double MISS = 0.12;

  private SnowballBots() {}

  static Optional<BotMove> fights(
      SnowballFight round, Thrower bot, BotLevel level, TimeLimit time) {
    if (round.hasBallInTheAir(bot.player())) {
      return Optional.empty();
    }
    BotDice dice =
        BotDice.of(level, bot.player().value(), round.seed(), bot.throwsMade(), bot.lastMove());
    if (bot.duckedAt() != null) {
      int size = FORMED[(int) (dice.fraction() * FORMED.length)];
      return move("stand", bot.duckedAt() + size * SnowballFightRules.FORM_MILLIS + 50, time);
    }
    int from = Math.max(bot.lastMove(), bot.frozenUntil());
    if (!bot.walk().isStanding()) {
      return move("stop", from + LEAST_WALK_MILLIS + (int) (1000 * dice.fraction()), time);
    }
    if (dice.chance(WALKS)) {
      return move("walk " + (int) (360 * dice.fraction()), from + NEXT_MILLIS, time);
    }
    boolean full = bot.balls().size() >= SnowballFightRules.MOST_BALLS;
    if (bot.balls().isEmpty() || (!full && dice.chance(FORMS))) {
      return move("duck", from + NEXT_MILLIS, time);
    }
    List<Thrower> others =
        round.throwers().stream().filter(other -> other.team() != bot.team()).toList();
    if (others.isEmpty()) {
      return Optional.empty();
    }
    Thrower target = others.get((int) (dice.fraction() * others.size()));
    int at = from + (int) (AIM_MILLIS * level.slowness() * (0.7 + 0.6 * dice.fraction()));
    return move(throwAt(round, bot, target, dice, at), at, time);
  }

  private static String throwAt(
      SnowballFight round, Thrower bot, Thrower target, BotDice dice, int at) {
    double along = round.direction(bot.team()) * (target.walk().xAt(at) - bot.walk().xAt(at));
    double across = target.walk().zAt(at) - bot.walk().zAt(at);
    int rise = LEAST_RISE + (int) (dice.fraction() * MORE_RISE);
    double off = dice.hits() ? 1 : 1 + (dice.chance(0.5) ? 1 : -1) * MISS * (1 + dice.fraction());
    return "throw %s %d %d %d"
        .formatted(
            bot.balls().getLast(),
            Math.round(Math.toDegrees(Math.atan2(across, along)) * 10),
            rise,
            powerFor(Math.hypot(along, across) * off, rise));
  }

  /** The power with which a ball comes down at the chest of somebody at this distance. */
  static long powerFor(double distance, int rise) {
    double angle = Math.toRadians(rise / 10.0);
    double chest = SnowballFightRules.FIGURE_HEIGHT / 2;
    double falls = distance * Math.tan(angle) + SnowballFightRules.HAND_HEIGHT - chest;
    double speed = distance / Math.cos(angle) * Math.sqrt(SnowballFightRules.GRAVITY / (2 * falls));
    double part =
        (speed - SnowballFightRules.SLOWEST)
            / (SnowballFightRules.FASTEST - SnowballFightRules.SLOWEST);
    return Math.clamp(
        Math.round(part * SnowballFightRules.FULL_POWER), 0L, SnowballFightRules.FULL_POWER);
  }

  private static Optional<BotMove> move(String command, int at, TimeLimit time) {
    return Optional.of(
            new BotMove(
                RoundAction.SUGGEST,
                new RoundInput(command, null, at),
                time.start().plusMillis(at)))
        .filter(move -> move.at().isBefore(time.end()));
  }
}

package de.friendsduel.round.alienalarm;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.TimeLimit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** How bots play: a defender aims at the nearest alien, an attacker saves up for the next one. */
final class AlienBots {

  /** So often a medium bot aims anew, in ticks. */
  private static final int AIM_TICKS = 3;

  /** So hot a bot lets its laser get before it takes a break, and so cool until it goes on. */
  private static final int TOO_HOT = 80;

  /** How far a bot that misses aims beside the alien, in degrees. */
  private static final double MISS = 22;

  /** So much more often than it knows an answer a bot aims right. */
  private static final double AIMS_BETTER = 0.28;

  private static final List<AlienKind> LIKED =
      List.of(
          AlienKind.KRABBLER,
          AlienKind.KRABBLER,
          AlienKind.KRABBLER,
          AlienKind.GLIBBER,
          AlienKind.GLIBBER,
          AlienKind.FLITZER,
          AlienKind.GEIST,
          AlienKind.BROCKEN,
          AlienKind.KOENIGIN);

  /** How often a bot wishes for a power instead of the next alien. */
  private static final double POWER_WISH = 0.2;

  /** With so many own aliens on the field a power is worth its price. */
  private static final int WORTH_A_POWER = 3;

  private AlienBots() {}

  static BotMove defends(AlienAlarm round, Defender bot, BotLevel level, TimeLimit time) {
    int pause = Math.max(1, (int) Math.round(AIM_TICKS * level.slowness()));
    int at = Math.max(round.tick(), bot.aimedAt() + pause);
    BotDice dice = BotDice.of(level, bot.player().value(), round.half(), bot.aimedAt());
    Optional<Alien> target =
        round.aliens().stream()
            .filter(alien -> !alien.hidden())
            .filter(alien -> distance(bot, alien) <= AlienAlarmRules.LASER_REACH)
            .min(Comparator.comparingDouble(alien -> distance(bot, alien)));
    int angle =
        target
            .map(alien ->
                Math.toDegrees(
                        Math.atan2(
                            alien.bodyY() - bot.y() + AlienAlarmRules.LASER_HEIGHT,
                            alien.placeX() - bot.x()))
                    + (dice.chance(level.hitChance() + AIMS_BETTER)
                        ? 0
                        : dice.chance(0.5) ? MISS : -MISS))
            .map(degrees -> Math.floorMod(Math.round(degrees), 360))
            .orElse(bot.angle());
    boolean fires = target.isPresent() && !bot.hot() && bot.heat() < TOO_HOT;
    return BotMove.suggest(
        "aim " + round.half() + " " + angle + " " + (fires ? "on" : "off"),
        AlienAlarmRules.tickAfter(time.start(), at));
  }

  private static double distance(Defender bot, Alien alien) {
    return Math.hypot(
        alien.placeX() - bot.x(), alien.bodyY() - bot.y() + AlienAlarmRules.LASER_HEIGHT);
  }

  private static boolean isWorth(AlienAlarm round, Attacker bot, AlienPower power) {
    boolean crowd =
        round.aliens().stream().filter(alien -> alien.colour() == bot.colour()).count()
            >= WORTH_A_POWER;
    return crowd
        && switch (power) {
          case TURBO -> bot.turbo() == 0;
          case STOERUNG -> round.nextToJam(bot.player()).isPresent();
        };
  }

  static Optional<BotMove> attacks(AlienAlarm round, Attacker bot, BotLevel level) {
    BotDice dice = BotDice.of(level, bot.player().value(), round.seed(), round.half(), bot.sent());
    AlienKind next = dice.oneOf(LIKED);
    if (dice.chance(POWER_WISH)) {
      AlienPower power = dice.chance(0.5) ? AlienPower.TURBO : AlienPower.STOERUNG;
      if (isWorth(round, bot, power)) {
        return bot.canPay(power.price())
            ? Optional.of(BotMove.suggest("power " + round.half() + " " + power, round.now()))
            : Optional.empty();
      }
    }
    // A weaker bot thinks longer, which here means that it saves up more than it needs.
    double spare = level.slowness() * 6 * dice.fraction();
    double enough = Math.min(AlienAlarmRules.MOST_ENERGY, next.price() + spare);
    if (bot.energy() < enough || round.isFull()) {
      return Optional.empty();
    }
    Section section = round.sectionOf(bot.player());
    int edge = section.from() + (int) (dice.fraction() * (section.to() - section.from()));
    return Optional.of(
        BotMove.suggest(
            "send " + round.half() + " " + next + " " + Math.floorMod(edge, AlienAlarmRules.EDGE),
            round.now()));
  }
}

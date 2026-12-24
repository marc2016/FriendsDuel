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

  private static final List<AlienKind> LIKED =
      List.of(
          AlienKind.KRABBLER,
          AlienKind.KRABBLER,
          AlienKind.KRABBLER,
          AlienKind.GLIBBER,
          AlienKind.GLIBBER,
          AlienKind.FLITZER,
          AlienKind.BROCKEN);

  private AlienBots() {}

  static BotMove defends(AlienAlarm round, Defender bot, BotLevel level, TimeLimit time) {
    int pause = Math.max(1, (int) Math.round(AIM_TICKS * level.slowness()));
    int at = Math.max(round.tick(), bot.aimedAt() + pause);
    BotDice dice = BotDice.of(level, bot.player().value(), round.half(), bot.aimedAt());
    Optional<Alien> target =
        round.aliens().stream()
            .filter(alien -> distance(bot, alien) <= AlienAlarmRules.LASER_REACH)
            .min(Comparator.comparingDouble(alien -> distance(bot, alien)));
    int angle =
        target
            .map(alien ->
                Math.toDegrees(
                        Math.atan2(
                            alien.bodyY() - bot.y() + AlienAlarmRules.LASER_HEIGHT,
                            alien.placeX() - bot.x()))
                    + (dice.hits() ? 0 : dice.chance(0.5) ? MISS : -MISS))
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

  static Optional<BotMove> attacks(AlienAlarm round, Attacker bot, BotLevel level) {
    BotDice dice = BotDice.of(level, bot.player().value(), round.seed(), round.half(), bot.sent());
    AlienKind next = dice.oneOf(LIKED);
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

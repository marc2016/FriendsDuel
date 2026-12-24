package de.friendsduel.round.sockhunt;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.TimeLimit;
import java.util.List;
import java.util.Optional;

/** How bots hunt: every now and then they throw at a sock they have had time to see. */
final class SockBots {

  /** So long a medium bot takes from one throw to the next. */
  private static final int THROW_MILLIS = 2100;

  /** A sock has to fly this long before a medium bot throws at it. */
  private static final int NOTICE_MILLIS = 900;

  private static final int LOOK_AGAIN_MILLIS = 300;

  /** How far beside the sock a bot aims that misses. */
  private static final double MISS = 24;

  private SockBots() {}

  static Optional<BotMove> hunts(SockHunt round, Hunter bot, BotLevel level, TimeLimit time) {
    BotDice dice = BotDice.of(level, bot.player().value(), round.socks().size(), bot.throwsMade());
    int end = round.settings().seconds() * 1000;
    int wait = (int) (THROW_MILLIS * level.slowness() * (0.7 + 0.6 * dice.fraction()));
    boolean hits = dice.hits();
    double choice = dice.fraction();
    double side = dice.chance(0.5) ? 1 : -1;
    int notice = (int) (NOTICE_MILLIS * level.slowness());
    for (int at = Math.max(bot.lastThrow() + wait, bot.readyAt());
        at < end;
        at += LOOK_AGAIN_MILLIS) {
      int now = at;
      List<Sock> seen =
          round.flyingAt(now).stream()
              .filter(sock -> now - sock.start() >= notice && isInTheYard(sock.at(now)))
              .toList();
      if (!seen.isEmpty()) {
        Sock sock = seen.get((int) (choice * seen.size()));
        Sock.Place place = sock.at(now);
        double beside =
            hits ? 0 : side * (SockHuntRules.HALF_SOCK_WIDTH * sock.distance().scale() + MISS);
        return Optional.of(
            new BotMove(
                RoundAction.SUGGEST,
                new RoundInput(
                    "throw %d %d".formatted(Math.round(place.x() + beside), Math.round(place.y())),
                    null,
                    now),
                time.start().plusMillis(now)));
      }
    }
    return Optional.empty();
  }

  private static boolean isInTheYard(Sock.Place place) {
    return place.x() > 0 && place.x() < SockHuntRules.WIDTH;
  }
}

package de.friendsduel.round.taprace;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.taprace.TapRacePhase.Running;
import java.time.Instant;
import java.util.Optional;

/**
 * A bot taps about as fast as a person, a hard one like somebody with practice, and reports its
 * taps in small bundles like a device. In every heat it is a little faster or slower.
 */
final class TapRaceBot {

  private static final int TAPS_PER_REPORT = 3;
  private static final double TAPS_PER_SECOND = 7.2;

  private TapRaceBot() {}

  static Optional<BotMove> moveOf(TapRace state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Running running)) {
      return Optional.empty();
    }
    return state
        .laneRunBy(bot)
        .map(lane -> {
          Instant last = lane.bucket().filledAt();
          double form =
              0.92 + 0.16 * BotDice.of(level, bot.value(), running.timeLimit().start()).fraction();
          double unevenness = 0.85 + 0.3 * BotDice.of(level, bot.value(), last).fraction();
          double seconds = TAPS_PER_REPORT / (tapsPerSecond(level) * form) * unevenness;
          return new BotMove(
              RoundAction.SUGGEST,
              new RoundInput(TapRaceRoundType.TAP, TAPS_PER_REPORT),
              last.plusMillis(Math.round(seconds * 1000)));
        });
  }

  private static double tapsPerSecond(BotLevel level) {
    return TAPS_PER_SECOND / Math.sqrt(level.slowness());
  }
}

package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.blindstopwatch.StopwatchPhase.Running;
import java.util.Optional;

/**
 * A bot counts silently like a person: it stops near the target, the closer the stronger it is, and
 * reports the time as a device would measure it.
 */
final class BlindStopwatchBot {

  /** The widest miss of a bot, scaled by the spread of its level. */
  private static final int WIDEST_MISS_MILLIS = 3_000;

  private BlindStopwatchBot() {}

  static Optional<BotMove> moveOf(BlindStopwatch state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Running running)
        || !state.takesPart(bot)
        || state.stopOf(bot).isPresent()) {
      return Optional.empty();
    }
    var dice = BotDice.of(level, bot.value(), state.heat(), running.startAt());
    // Two draws make small misses likelier than large ones.
    double miss = (dice.fraction() + dice.fraction()) - 1;
    int millis =
        Math.max(
            0,
            state.target() * 1000 + (int) Math.round(miss * level.spread() * WIDEST_MISS_MILLIS));
    return Optional.of(
        new BotMove(
            RoundAction.BUZZ, RoundInput.measured(millis), running.startAt().plusMillis(millis)));
  }
}

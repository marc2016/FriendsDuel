package de.friendsduel.round.hotpotato;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Holding;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

/**
 * A bot notices the potato, cools it down and throws it to any opponent. The better it is, the
 * sooner it gets rid of it. It knows as little as everybody else about when the potato pops.
 */
final class HotPotatoBot {

  private static final int NOTICES_AFTER_MILLIS = 700;
  private static final int TAP_MILLIS = 170;
  private static final int AIMS_FOR_MILLIS = 600;
  private static final int FASTEST_TAP_MILLIS = 90;

  private HotPotatoBot() {}

  static Optional<BotMove> moveOf(HotPotato state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Holding holding) || !holding.holder().equals(bot)) {
      return Optional.empty();
    }
    Instant last = holding.lastTapAt() == null ? holding.heldSince() : holding.lastTapAt();
    var dice = BotDice.of(level, bot.value(), holding.jumps(), holding.taps(), last);
    int typical =
        holding.cool()
            ? AIMS_FOR_MILLIS
            : holding.lastTapAt() == null ? NOTICES_AFTER_MILLIS : TAP_MILLIS;
    long millis = Math.round(typical * level.slowness() * (0.8 + 0.4 * dice.fraction()));
    Instant at = last.plusMillis(Math.max(millis, FASTEST_TAP_MILLIS));
    if (!holding.cool()) {
      return Optional.of(move(HotPotatoRoundType.TAP, null, at));
    }
    List<Nickname> opponents = state.opponentsOf(bot);
    return opponents.isEmpty()
        ? Optional.empty()
        : Optional.of(
            move(HotPotatoRoundType.THROW, state.everyone().indexOf(dice.oneOf(opponents)), at));
  }

  private static BotMove move(String text, @Nullable Integer choice, Instant at) {
    return new BotMove(RoundAction.SUGGEST, new RoundInput(text, choice), at);
  }
}

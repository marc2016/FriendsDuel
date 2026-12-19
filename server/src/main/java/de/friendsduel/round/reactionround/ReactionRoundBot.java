package de.friendsduel.round.reactionround;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.reactionround.ReactionPhase.Waiting;
import java.util.Optional;

/**
 * A bot reacts like a person: about a third of a second after the signal for a medium bot, faster
 * or slower by its level, and now and then it starts too early. It reports the time it waited, as a
 * device would measure it.
 */
final class ReactionRoundBot {

  private static final int TYPICAL_REACTION_MILLIS = 320;

  private ReactionRoundBot() {}

  static Optional<BotMove> moveOf(ReactionRound state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Waiting waiting)
        || !state.takesPart(bot)
        || state.pressOf(bot).isPresent()) {
      return Optional.empty();
    }
    var dice = BotDice.of(level, bot.value(), state.heat(), waiting.signalAt());
    int millis =
        dice.chance(falseStartChance(level))
            ? -(150 + (int) Math.round(dice.fraction() * 650))
            : (int)
                Math.round(
                    TYPICAL_REACTION_MILLIS * level.slowness() * (0.75 + 0.5 * dice.fraction()));
    return Optional.of(
        new BotMove(
            RoundAction.BUZZ, RoundInput.measured(millis), waiting.signalAt().plusMillis(millis)));
  }

  private static double falseStartChance(BotLevel level) {
    return switch (level) {
      case EASY -> 0.08;
      case MEDIUM, JOKER, BLUFFER -> 0.04;
      case HARD, QUIZ_ACE -> 0.02;
    };
  }
}

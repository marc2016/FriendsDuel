package de.friendsduel.round.estimationduel;

import de.friendsduel.estimation.EstimationQuestionRules;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.estimationduel.EstimationPhase.Estimating;
import java.time.Duration;
import java.util.Optional;

/**
 * A bot knows the right number and estimates around it: the higher its level, the closer, and a
 * hard bot hits it now and then exactly.
 */
final class EstimationDuelBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(8);
  private static final double BULLSEYE_SHARE = 0.25;

  private EstimationDuelBot() {}

  static Optional<BotMove> moveOf(EstimationDuel state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Estimating estimating)
        || !state.participates(bot)
        || state.estimateOf(bot).isPresent()) {
      return Optional.empty();
    }
    var dice = BotDice.of(level, bot.value(), state.current(), estimating.timeLimit().start());
    long answer = state.question().answer();
    long estimate = estimateOf(answer, level, dice);
    return Optional.of(
        BotMove.answer(
            Long.toString(estimate),
            dice.after(
                estimating.timeLimit().start(),
                TYPICAL_THINKING,
                estimating.timeLimit().end().minusSeconds(1))));
  }

  static long estimateOf(long answer, BotLevel level, BotDice dice) {
    if (dice.chance(level.hitChance() * level.hitChance() * BULLSEYE_SHARE)) {
      return answer;
    }
    double offset = (dice.fraction() * 2 - 1) * level.spread();
    long estimate = Math.round(answer * (1 + offset));
    if (estimate == answer && answer > 0 && level != BotLevel.HARD) {
      estimate = answer + (dice.chance(0.5) ? 1 : -1);
    }
    return Math.clamp(estimate, 0, EstimationQuestionRules.MAX_NUMBER);
  }
}

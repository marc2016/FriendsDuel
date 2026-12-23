package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.majoritygame.MajorityPhase.Answering;
import java.time.Duration;
import java.util.List;
import java.util.Optional;

/**
 * A bot answers like the survey behind the question: it picks one of the likely answers by its
 * share. A hard bot leans to the most likely ones, an easy bot picks almost at random.
 */
final class MajorityGameBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(7);

  private MajorityGameBot() {}

  static Optional<BotMove> moveOf(MajorityGame state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Answering answering)
        || !state.participates(bot)
        || state.answerOf(bot).isPresent()) {
      return Optional.empty();
    }
    List<LikelyAnswer> likely = state.question().likelyAnswers();
    if (likely.isEmpty()) {
      return Optional.empty();
    }
    var dice = BotDice.of(level, bot.value(), state.current(), answering.timeLimit().start());
    return Optional.of(
        BotMove.answer(
            pick(likely, level, dice).text(),
            dice.after(
                answering.timeLimit().start(),
                TYPICAL_THINKING,
                answering.timeLimit().end().minusSeconds(1))));
  }

  // The weight of an answer is its share to the power of the level: 0 picks evenly, 2 strongly
  // prefers the top answers.
  static LikelyAnswer pick(List<LikelyAnswer> likely, BotLevel level, BotDice dice) {
    double power =
        switch (level) {
          case EASY -> 0.2;
          case MEDIUM, JOKER, BLUFFER -> 1.0;
          case HARD, QUIZ_ACE -> 2.5;
        };
    double[] weights =
        likely.stream()
            .mapToDouble(answer -> Math.pow(Math.max(answer.share(), 1), power))
            .toArray();
    double total = 0;
    for (double weight : weights) {
      total += weight;
    }
    double drawn = dice.fraction() * total;
    for (int index = 0; index < weights.length; index++) {
      drawn -= weights[index];
      if (drawn < 0) {
        return likely.get(index);
      }
    }
    return likely.getLast();
  }
}

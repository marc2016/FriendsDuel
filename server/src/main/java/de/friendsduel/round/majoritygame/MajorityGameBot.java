package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.majoritygame.MajorityPhase.Answering;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * A bot answers like the survey behind the question: it picks one of the likely answers by its
 * share. A hard bot leans to the most likely ones, an easy bot picks almost at random. For a
 * thinking bot the language model says what most people would answer.
 */
final class MajorityGameBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(7);

  static final String GAME =
      """
      Spiel "Mehrheit gewinnt": Alle beantworten dieselbe Frage, und Punkte gibt es für die \
      Antwort, die die meisten geben. Es zählt nicht, was stimmt, sondern was die meisten sagen.\
      """;

  // How often a thinking bot takes the first and the second of its ideas, so that several bots do
  // not make up a majority of their own.
  private static final double FIRST_IDEA = 0.6;
  private static final double SECOND_IDEA = 0.27;

  private MajorityGameBot() {}

  static Optional<BotMove> thinkingMoveOf(
      MajorityGame state, Nickname bot, BotLevel level, BotMind mind) {
    if (!(state.phase() instanceof Answering answering)
        || !state.participates(bot)
        || state.answerOf(bot).isPresent()) {
      return Optional.empty();
    }
    Instant start = answering.timeLimit().start();
    Instant latest = answering.timeLimit().end().minusSeconds(1);
    String task =
        """
        Welche drei Antworten geben Leute in Deutschland hier am häufigsten? Je ein bis zwei \
        Wörter, die häufigste zuerst. Antworte mit einer Antwort je Zeile, ohne Nummern.\
        """;
    List<String> ideas =
        mind
            .thought(new BotQuestion(level, GAME, "Frage: " + state.question().question(), task))
            .map(ThinkingBots::listed)
            .orElse(List.of())
            .stream()
            .filter(idea -> idea.length() <= MajorityGameRoundType.MAX_ANSWER_LENGTH)
            .toList();
    if (ideas.isEmpty()) {
      return moveOf(state, bot, level)
          .map(byRules ->
              new BotMove(byRules.action(), byRules.input(), ThinkingBots.giveUpAt(start, latest)));
    }
    var dice = BotDice.of(level, bot.value(), state.current(), start);
    return Optional.of(
        BotMove.answer(ideaOf(ideas, dice), dice.after(start, TYPICAL_THINKING, latest)));
  }

  private static String ideaOf(List<String> ideas, BotDice dice) {
    double drawn = dice.fraction();
    int index = drawn < FIRST_IDEA ? 0 : drawn < FIRST_IDEA + SECOND_IDEA ? 1 : 2;
    return ideas.get(Math.min(index, ideas.size() - 1));
  }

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

package de.friendsduel.round.estimationduel;

import de.friendsduel.estimation.EstimationQuestionRules;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.estimationduel.EstimationPhase.Estimating;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * A bot knows the right number and estimates around it: the higher its level, the closer, and a
 * hard bot hits it now and then exactly. A thinking bot does not know it: the language model
 * estimates for it, and only without a reply it falls back to the rules.
 */
final class EstimationDuelBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(8);
  private static final double BULLSEYE_SHARE = 0.25;

  static final String GAME =
      """
      Spiel "Schätzduell": Alle schätzen dieselbe Zahl, und wer am nächsten dran ist, bekommt \
      Punkte.\
      """;

  // Digits, grouped by dots or spaces if at all; what follows a comma does not count.
  private static final Pattern NUMBER = Pattern.compile("\\d{1,3}(?:[. ]\\d{3})+|\\d+");
  private static final Pattern IN_WORDS =
      Pattern.compile("tausend|million|milliarde|mio|mrd", Pattern.CASE_INSENSITIVE);

  private EstimationDuelBot() {}

  static Optional<BotMove> thinkingMoveOf(
      EstimationDuel state, Nickname bot, BotLevel level, BotMind mind) {
    return moveOf(state, bot, level)
        .map(byRules -> {
          String situation =
              "Du heißt %s.\nFrage: %s\nEinheit: %s"
                  .formatted(bot.value(), state.question().question(), state.question().unit());
          String task = "Schätze. Antworte nur mit einer ganzen Zahl in Ziffern, ohne Einheit.";
          return mind.thought(new BotQuestion(level, GAME, situation, task))
              .flatMap(EstimationDuelBot::numberIn)
              .map(estimate -> BotMove.answer(Long.toString(estimate), byRules.at()))
              .orElseGet(() -> {
                var limit = ((Estimating) state.phase()).timeLimit();
                Instant at = ThinkingBots.giveUpAt(limit.start(), limit.end().minusSeconds(1));
                return new BotMove(byRules.action(), byRules.input(), at);
              });
        });
  }

  static Optional<Long> numberIn(String reply) {
    Matcher number = NUMBER.matcher(reply);
    if (IN_WORDS.matcher(reply).find() || !number.find()) {
      return Optional.empty();
    }
    String digits = number.group().replaceAll("\\D", "");
    return digits.length() > Long.toString(EstimationQuestionRules.MAX_NUMBER).length()
        ? Optional.empty()
        : Optional.of(Long.parseLong(digits));
  }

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

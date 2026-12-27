package de.friendsduel.round.quizcake;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.quizcake.QuizCakePhase.Answering;
import de.friendsduel.round.quizcake.QuizCakePhase.Choosing;
import de.friendsduel.round.quizcake.QuizCakePhase.Voting;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.IntStream;

/**
 * A bot wishes for one topic, chooses any missing piece and knows the right answer as often as its
 * level says. For a thinking bot the language model answers the question.
 */
final class QuizCakeBot {

  private static final Duration TYPICAL_WISHING = Duration.ofSeconds(4);
  private static final Duration TYPICAL_CHOOSING = Duration.ofSeconds(4);
  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(6);
  // With others in the team a bot is slower: of equally many answers the first one counts, and that
  // should not always be the bot's.
  private static final Duration TYPICAL_THINKING_IN_A_TEAM = Duration.ofSeconds(10);
  private static final Duration LEFT_AT_THE_END = Duration.ofSeconds(1);

  static final String GAME =
      """
      Spiel "Quiztorte": ein Quiz mit vier Antworten je Frage. Genau eine Antwort ist richtig.\
      """;

  private static final Pattern LETTER = Pattern.compile("\\b([A-D])\\b");

  private QuizCakeBot() {}

  static Optional<BotMove> moveOf(QuizCake state, Nickname bot, BotLevel level) {
    return switch (state.phase()) {
      case Voting voting when state.participates(bot) && !state.finished().contains(bot) ->
          Optional.of(wish(state, bot, level, voting.timeLimit()));
      case Choosing choosing when choosing.chooser().equals(bot) -> {
        var dice = diceOf(state, bot, level, choosing.timeLimit());
        int piece = dice.oneOf(state.missingOf(state.atTurn()));
        yield Optional.of(
            choosing(
                RoundAction.ANSWER,
                piece,
                dice.after(
                    choosing.timeLimit().start(), TYPICAL_CHOOSING, latest(choosing.timeLimit()))));
      }
      case Answering answering when state.mayAnswer(bot) -> {
        var dice = diceOf(state, bot, level, answering.timeLimit());
        yield Optional.of(
            choosing(
                RoundAction.ANSWER,
                optionByTheRules(state, dice),
                answersAt(state, bot, dice, answering.timeLimit())));
      }
      default -> Optional.empty();
    };
  }

  static Optional<BotMove> thinkingMoveOf(
      QuizCake state, Nickname bot, BotLevel level, BotMind mind) {
    Optional<BotMove> byRules = moveOf(state, bot, level);
    if (!(state.phase() instanceof Answering answering)) {
      return byRules;
    }
    TimeLimit limit = answering.timeLimit();
    return byRules.map(move ->
        mind.thought(questionFor(state, level))
            .flatMap(QuizCakeBot::optionIn)
            .map(option -> choosing(RoundAction.ANSWER, option, move.at()))
            .orElseGet(() ->
                new BotMove(
                    move.action(),
                    move.input(),
                    ThinkingBots.giveUpAt(limit.start(), latest(limit)))));
  }

  private static BotMove wish(QuizCake state, Nickname bot, BotLevel level, TimeLimit limit) {
    var dice = diceOf(state, bot, level, limit);
    Instant at = dice.after(limit.start(), TYPICAL_WISHING, latest(limit));
    if (state.votesOf(bot).isEmpty()) {
      int topic = dice.oneOf(IntStream.range(0, state.offered().size()).boxed().toList());
      return choosing(RoundAction.SUGGEST, topic, at);
    }
    return new BotMove(RoundAction.ANSWER, RoundInput.none(), at);
  }

  static int optionByTheRules(QuizCake state, BotDice dice) {
    int right = state.rightOption();
    List<Integer> wrong =
        IntStream.range(0, state.optionsShown().size())
            .filter(option -> option != right)
            .boxed()
            .toList();
    return dice.hits() ? right : dice.oneOf(wrong);
  }

  private static Instant answersAt(QuizCake state, Nickname bot, BotDice dice, TimeLimit limit) {
    boolean alone = state.participantsOf(state.teamOf(bot)).size() == 1;
    return dice.after(
        limit.start(), alone ? TYPICAL_THINKING : TYPICAL_THINKING_IN_A_TEAM, latest(limit));
  }

  private static BotDice diceOf(QuizCake state, Nickname bot, BotLevel level, TimeLimit limit) {
    return BotDice.of(level, bot.value(), state.current(), limit.start());
  }

  private static Instant latest(TimeLimit limit) {
    return limit.end().minus(LEFT_AT_THE_END);
  }

  private static BotMove choosing(RoundAction action, int choice, Instant at) {
    return new BotMove(action, new RoundInput(null, choice), at);
  }

  private static BotQuestion questionFor(QuizCake state, BotLevel level) {
    List<String> options = state.optionsShown();
    String situation =
        "Thema: %s\nFrage: %s\nA: %s\nB: %s\nC: %s\nD: %s"
            .formatted(
                state.pieces().get(state.topic()).name(),
                state.question().question(),
                options.get(0),
                options.get(1),
                options.get(2),
                options.get(3));
    String task = "Welche Antwort ist richtig? Antworte nur mit dem Buchstaben A, B, C oder D.";
    return new BotQuestion(level, GAME, situation, task);
  }

  static Optional<Integer> optionIn(String reply) {
    Matcher letter = LETTER.matcher(reply);
    return letter.find() ? Optional.of(letter.group(1).charAt(0) - 'A') : Optional.empty();
  }
}

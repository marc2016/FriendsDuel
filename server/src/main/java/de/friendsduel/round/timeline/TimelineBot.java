package de.friendsduel.round.timeline;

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
import de.friendsduel.round.timeline.TimelinePhase.Placing;
import de.friendsduel.round.timeline.TimelinePhase.Stealing;
import de.friendsduel.timeline.TimelineCard;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * A bot first shows its tip and logs it in a moment later. By the rules it knows the right gap as
 * often as its level says. A thinking bot does not know it: the language model chooses, and only
 * without a usable reply the bot falls back to the rules.
 */
final class TimelineBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(6);
  // With others in the team a bot is slower: of equally many tips the first one counts, and that
  // should not always be the bot's.
  private static final Duration TYPICAL_THINKING_IN_A_TEAM = Duration.ofSeconds(12);
  private static final Duration BEFORE_LOCKING = Duration.ofSeconds(2);
  private static final Duration LEFT_FOR_LOCKING = Duration.ofSeconds(1);

  static final String GAME =
      """
      Spiel "Zeitstrahl": Karten mit Ereignissen liegen nach Jahren geordnet auf einem Strahl. \
      Dein Team ordnet eine neue Karte in die richtige Lücke ein.\
      """;

  private static final Pattern NUMBER = Pattern.compile("\\d+");

  private TimelineBot() {}

  static Optional<BotMove> moveOf(Timeline state, Nickname bot, BotLevel level) {
    return limitOf(state)
        .filter(limit -> state.mayChoose(bot))
        .map(limit ->
            state
                .tipOf(bot)
                .map(tip -> locking(tip, limit))
                .orElseGet(() -> tipByTheRules(state, bot, level, limit)));
  }

  static Optional<BotMove> thinkingMoveOf(
      Timeline state, Nickname bot, BotLevel level, BotMind mind) {
    return moveOf(state, bot, level)
        .map(byRules -> {
          if (byRules.action() != RoundAction.SUGGEST) {
            return byRules;
          }
          return mind.thought(questionFor(state, bot, level))
              .flatMap(reply -> gapIn(reply, state))
              .map(gap -> choosing(RoundAction.SUGGEST, gap, byRules.at()))
              .orElseGet(() -> {
                TimeLimit limit = limitOf(state).orElseThrow();
                return new BotMove(
                    byRules.action(),
                    byRules.input(),
                    ThinkingBots.giveUpAt(limit.start(), latestTip(limit)));
              });
        });
  }

  private static Optional<TimeLimit> limitOf(Timeline state) {
    return switch (state.phase()) {
      case Placing placing -> Optional.of(placing.timeLimit());
      case Stealing stealing -> Optional.of(stealing.timeLimit());
      default -> Optional.empty();
    };
  }

  private static BotMove locking(TimelineTip tip, TimeLimit limit) {
    Instant at = tip.at().plus(BEFORE_LOCKING);
    Instant latest = limit.end().minus(LEFT_FOR_LOCKING);
    return choosing(RoundAction.ANSWER, tip.gap(), at.isAfter(latest) ? latest : at);
  }

  private static BotMove tipByTheRules(
      Timeline state, Nickname bot, BotLevel level, TimeLimit limit) {
    var dice = BotDice.of(level, bot.value(), state.current(), limit.start());
    boolean alone = state.participantsOf(state.atTurn().orElseThrow()).size() == 1;
    Instant at =
        dice.after(
            limit.start(), alone ? TYPICAL_THINKING : TYPICAL_THINKING_IN_A_TEAM, latestTip(limit));
    return choosing(RoundAction.SUGGEST, gapByTheRules(state, dice), at);
  }

  private static Instant latestTip(TimeLimit limit) {
    return limit.end().minus(LEFT_FOR_LOCKING).minus(BEFORE_LOCKING);
  }

  static int gapByTheRules(Timeline state, BotDice dice) {
    List<Integer> wrong = state.openGaps().stream().filter(gap -> !state.fits(gap)).toList();
    return dice.hits() || wrong.isEmpty() ? state.rightGap() : dice.oneOf(wrong);
  }

  private static BotMove choosing(RoundAction action, int gap, Instant at) {
    return new BotMove(action, new RoundInput(null, gap), at);
  }

  private static BotQuestion questionFor(Timeline state, Nickname bot, BotLevel level) {
    TimelineCard card = state.card();
    String situation =
        "Du heißt %s.\nNeue Karte: %s (%s)\nLücken:\n%s"
            .formatted(
                bot.value(),
                card.title(),
                card.event(),
                state.openGaps().stream()
                    .map(gap -> "%d: %s".formatted(gap + 1, gapInWords(state, gap)))
                    .collect(Collectors.joining("\n")));
    String task = "In welche Lücke gehört die neue Karte? Antworte nur mit der Nummer der Lücke.";
    return new BotQuestion(level, GAME, situation, task);
  }

  private static String gapInWords(Timeline state, int gap) {
    List<TimelineCard> line = state.line();
    if (gap == 0) {
      return "vor " + lying(line.getFirst());
    }
    return gap == line.size()
        ? "nach " + lying(line.getLast())
        : "zwischen %s und %s".formatted(lying(line.get(gap - 1)), lying(line.get(gap)));
  }

  private static String lying(TimelineCard card) {
    return "%s, %s (%d)".formatted(card.title(), card.event(), card.year());
  }

  static Optional<Integer> gapIn(String reply, Timeline state) {
    Matcher number = NUMBER.matcher(reply);
    if (!number.find() || number.group().length() > 2) {
      return Optional.empty();
    }
    return Optional.of(Integer.parseInt(number.group()) - 1).filter(state.openGaps()::contains);
  }
}

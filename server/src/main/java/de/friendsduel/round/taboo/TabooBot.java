package de.friendsduel.round.taboo;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.taboo.TabooPhase.Explaining;
import de.friendsduel.round.taboo.TabooPhase.Ready;
import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * A thinking bot in a taboo round with typed hints. As explainer it thinks up all hints for a card
 * at once and gives them one after the other, then skips the card. As guesser it knows only the
 * hints and the guesses so far and guesses once after each hint. As guardian it has nothing to do,
 * because a typed hint with a forbidden word is not let through. Without a reply it skips the card
 * or lets the hint pass.
 */
final class TabooBot {

  static final String GAME =
      """
      Spiel "Tabu": Ein Spieler erklärt seinem Team mit getippten Hinweisen einen Begriff, ohne \
      den Begriff und ohne die verbotenen Wörter der Karte zu benutzen. Sein Team rät.\
      """;
  private static final Duration BEFORE_THE_TURN = Duration.ofSeconds(6);
  private static final Duration BETWEEN_HINTS = Duration.ofSeconds(8);
  private static final Duration BEFORE_A_GUESS = Duration.ofSeconds(5);

  private TabooBot() {}

  static Optional<BotMove> moveOf(Taboo state, Nickname bot, BotLevel level, BotMind mind) {
    if (!state.participates(bot) || state.settings().explaining() != TabooExplaining.TYPED) {
      return Optional.empty();
    }
    return switch (state.phase()) {
      case Ready ready when state.isExplainer(bot) -> {
        // Asked early, so that the first hint is there when the turn begins.
        if (state.hasCardsLeft()) {
          mind.thought(hintsFor(state.deck().get(state.nextCard()), level));
        }
        yield Optional.of(
            choosing(TabooRoundType.GO, ready.timeLimit().start().plus(BEFORE_THE_TURN)));
      }
      case Explaining explaining when state.isExplainer(bot) ->
          Optional.of(explain(state, level, mind, explaining));
      case Explaining explaining when state.isGuesser(bot) ->
          guess(state, bot, level, mind, explaining);
      default -> Optional.empty();
    };
  }

  private static BotMove explain(Taboo state, BotLevel level, BotMind mind, Explaining explaining) {
    TabooCard card = state.runningCard().orElseThrow();
    Instant shownAt = shownAt(explaining);
    Instant latest = latest(explaining);
    Optional<String> reply = mind.thought(hintsFor(card, level));
    if (reply.isEmpty()) {
      return choosing(TabooRoundType.SKIP, ThinkingBots.giveUpAt(shownAt, latest));
    }
    List<String> hints =
        ThinkingBots.listed(reply.get()).stream()
            .filter(hint -> hint.length() <= TabooRoundType.MAX_HINT_LENGTH)
            .filter(hint -> TabooWords.problemWith(hint, card).isEmpty())
            .toList();
    int given = (int) state.lines().stream().filter(TabooLine::hint).count();
    Instant at =
        explaining.lastHintAt() == null
            ? ThinkingBots.thoughtAt(level, shownAt, latest)
            : earlier(explaining.lastHintAt().plus(BETWEEN_HINTS), latest);
    return given < hints.size()
        ? BotMove.suggest(hints.get(given), at)
        : choosing(TabooRoundType.SKIP, at);
  }

  private static BotQuestion hintsFor(TabooCard card, BotLevel level) {
    String situation =
        "Du erklärst den Begriff: %s\nVerboten sind auch in anderen Wortformen: %s"
            .formatted(
                card.term(),
                card.forbidden().stream()
                    .map(ForbiddenWord::word)
                    .collect(Collectors.joining(", ")));
    String task =
        """
        Schreib fünf kurze Hinweise, die zusammen immer deutlicher werden, jeden höchstens 80 \
        Zeichen lang. Kein Hinweis darf den Begriff, ein verbotenes Wort oder einen Teil davon \
        enthalten. Antworte mit einem Hinweis je Zeile, ohne Nummern.\
        """;
    return new BotQuestion(level, GAME, situation, task).withLongestReply(700);
  }

  private static Optional<BotMove> guess(
      Taboo state, Nickname bot, BotLevel level, BotMind mind, Explaining explaining) {
    List<TabooLine> lines = state.lines();
    int lastHint = lines.stream().map(TabooLine::hint).toList().lastIndexOf(true);
    if (lastHint < 0
        || lines.stream().skip(lastHint).anyMatch(line -> line.player().equals(bot.value()))) {
      return Optional.empty();
    }
    // Only what was there with the hint, so that a guess of a teammate asks no new question.
    String situation =
        lines.stream()
            .limit(lastHint + 1L)
            .map(line -> (line.hint() ? "Hinweis: " : "Falscher Tipp: ") + line.text())
            .collect(Collectors.joining("\n"));
    String task =
        """
        Welcher Begriff ist gesucht? Nenne drei verschiedene Tipps, den wahrscheinlichsten \
        zuerst. Antworte mit einem Tipp je Zeile, ohne Nummern.\
        """;
    Instant hintedAt =
        explaining.lastHintAt() == null ? shownAt(explaining) : explaining.lastHintAt();
    BotDice dice = BotDice.of(level, bot.value(), explaining.card(), lastHint, hintedAt);
    return mind.thought(new BotQuestion(level, GAME, situation, task))
        .flatMap(reply ->
            ThinkingBots.listed(reply).stream()
                .filter(tip -> tip.length() <= TabooRoundType.MAX_GUESS_LENGTH)
                .filter(tip -> !guessedAlready(lines, tip))
                .findFirst())
        .map(tip -> BotMove.answer(tip, dice.after(hintedAt, BEFORE_A_GUESS, latest(explaining))));
  }

  private static boolean guessedAlready(List<TabooLine> lines, String tip) {
    String wanted = TabooWords.normalized(tip);
    return lines.stream()
        .filter(line -> !line.hint())
        .anyMatch(line -> TabooWords.normalized(line.text()).equals(wanted));
  }

  private static BotMove choosing(int choice, Instant at) {
    return new BotMove(RoundAction.SUGGEST, new RoundInput(null, choice), at);
  }

  private static Instant shownAt(Explaining explaining) {
    return explaining.shownAt() == null ? explaining.timeLimit().start() : explaining.shownAt();
  }

  private static Instant latest(Explaining explaining) {
    return explaining.timeLimit().end().minusSeconds(1);
  }

  private static Instant earlier(Instant one, Instant other) {
    return one.isBefore(other) ? one : other;
  }
}

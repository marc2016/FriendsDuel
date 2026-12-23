package de.friendsduel.round.wordround;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.wordround.WordPhase.Checking;
import de.friendsduel.round.wordround.WordPhase.Writing;
import de.friendsduel.words.WordEntry;
import de.friendsduel.words.WordText;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * A thinking bot in Stadt, Land, Fluss: the language model finds a word for every category with the
 * letter of the turn, and the bot writes them one after the other. Without a reply it falls back on
 * the words of the catalog, like a rule-based bot, and fills a field only as often as its level
 * hits. In the check it agrees with everything and is done at once.
 */
final class WordRoundBot {

  static final String GAME =
      """
      Spiel "Stadt, Land, Fluss": Zu einem Buchstaben schreibt jeder Spieler für jede Kategorie \
      ein passendes Wort, das mit diesem Buchstaben beginnt. Seltene, aber richtige Wörter \
      bringen mehr Punkte.\
      """;

  private static final Duration BETWEEN_WORDS = Duration.ofSeconds(4);

  private WordRoundBot() {}

  static Optional<BotMove> move(WordRound state, Nickname bot, BotLevel level, BotMind mind) {
    if (!state.participates(bot)) {
      return Optional.empty();
    }
    return switch (state.phase()) {
      case Writing writing when writing.stoppedBy() == null ->
          write(state, bot, level, mind, writing);
      case Checking checking when !checking.done().contains(bot) ->
          Optional.of(
              new BotMove(
                  RoundAction.SUGGEST,
                  new RoundInput(WordRoundType.DONE, null),
                  ThinkingBots.thoughtAt(
                      level, checking.timeLimit().start(), checking.timeLimit().end())));
      default -> Optional.empty();
    };
  }

  private static Optional<BotMove> write(
      WordRound state, Nickname bot, BotLevel level, BotMind mind, Writing writing) {
    List<Integer> open =
        IntStream.range(0, state.categories().size())
            .filter(category ->
                state.written().stream()
                    .noneMatch(field -> field.player().equals(bot) && field.category() == category))
            .boxed()
            .toList();
    if (open.isEmpty()) {
      return Optional.empty();
    }
    int category = open.getFirst();
    int filled = state.categories().size() - open.size();
    Instant start = writing.timeLimit().start();
    Instant latest = writing.timeLimit().end().minusSeconds(2);
    Optional<List<String>> words = wordsOf(state, level, mind);
    if (words.isPresent()) {
      String word = words.get().get(category);
      Instant at =
          ThinkingBots.thoughtAt(level, start, latest).plus(BETWEEN_WORDS.multipliedBy(filled));
      return fits(state, word)
          ? Optional.of(writing(word, category, min(at, latest)))
          : skipped(state, bot, level, mind, writing, open);
    }
    return fromCatalog(state, bot, level, category)
        .map(word ->
            writing(
                word,
                category,
                min(
                    ThinkingBots.giveUpAt(start, latest).plus(BETWEEN_WORDS.multipliedBy(filled)),
                    latest)));
  }

  // A word that does not fit leaves its field empty; the bot goes on with the next one.
  private static Optional<BotMove> skipped(
      WordRound state,
      Nickname bot,
      BotLevel level,
      BotMind mind,
      Writing writing,
      List<Integer> open) {
    List<String> words = wordsOf(state, level, mind).orElseThrow();
    int filled = state.categories().size() - open.size();
    Instant latest = writing.timeLimit().end().minusSeconds(2);
    return open.stream()
        .filter(category -> fits(state, words.get(category)))
        .findFirst()
        .map(category ->
            writing(
                words.get(category),
                category,
                min(
                    ThinkingBots.thoughtAt(level, writing.timeLimit().start(), latest)
                        .plus(BETWEEN_WORDS.multipliedBy(filled)),
                    latest)));
  }

  private static Optional<List<String>> wordsOf(WordRound state, BotLevel level, BotMind mind) {
    List<String> names = state.categories().stream().map(category -> category.name()).toList();
    String task =
        """
        Der Buchstabe ist %s. Finde für jede Kategorie ein Wort, das mit %s beginnt. Antworte \
        mit genau %d Zeilen, eine je Kategorie in dieser Reihenfolge, nur das Wort:
        %s\
        """
            .formatted(
                state.letter(),
                state.letter(),
                names.size(),
                IntStream.range(0, names.size())
                    .mapToObj(index -> (index + 1) + ". " + names.get(index))
                    .collect(Collectors.joining("\n")));
    return mind.thought(new BotQuestion(level, GAME, "Du schreibst gerade.", task))
        .map(reply ->
            reply
                .lines()
                .map(line -> line.replaceFirst("^\\s*\\d+[.)]\\s*", ""))
                .map(line -> line.contains(":") ? line.substring(line.indexOf(':') + 1) : line)
                .map(ThinkingBots::clean)
                .filter(line -> !line.isEmpty())
                .toList())
        .filter(lines -> lines.size() >= names.size());
  }

  private static boolean fits(WordRound state, String word) {
    return !word.isEmpty()
        && word.length() <= 40
        && WordText.normalized(word).startsWith(state.letter().toLowerCase(Locale.GERMAN));
  }

  private static Optional<String> fromCatalog(
      WordRound state, Nickname bot, BotLevel level, int category) {
    BotDice dice = BotDice.of(level, "word", state.turn(), category, bot.value());
    List<WordEntry> listed = state.listedFor(category);
    if (listed.isEmpty() || !dice.hits()) {
      return Optional.empty();
    }
    return Optional.of(dice.oneOf(listed).text());
  }

  private static BotMove writing(String word, int category, Instant at) {
    return new BotMove(RoundAction.SUGGEST, new RoundInput(word, category), at);
  }

  private static Instant min(Instant one, Instant other) {
    return one.isBefore(other) ? one : other;
  }
}

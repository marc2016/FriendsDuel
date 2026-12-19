package de.friendsduel.round.undercover;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.undercover.UndercoverPhase.Clue;
import de.friendsduel.round.undercover.UndercoverPhase.Guessing;
import de.friendsduel.round.undercover.UndercoverPhase.Voting;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * A thinking bot in Undercover: it knows only its own word, like every player. It gives clues that
 * fit its word without giving it away, votes for the player whose clues fit least, and guesses the
 * word of the others once it is unmasked as the spy. Without a reply it sits the clue out, votes
 * for a player drawn by chance and lets the guess go.
 */
final class UndercoverBot {

  static final String GAME =
      """
      Spiel "Undercover": Alle Spieler bekommen dasselbe geheime Wort, nur ein Spion bekommt \
      ein ähnliches, anderes Wort und weiß selbst nicht, dass er der Spion ist. Reihum gibt jeder \
      einen kurzen Hinweis auf sein Wort, ohne es zu nennen. Danach stimmen alle ab, wer der \
      Spion ist. Wird der Spion enttarnt, darf er das Wort der anderen raten.\
      """;

  private UndercoverBot() {}

  static Optional<BotMove> move(UndercoverRound state, Nickname bot, BotLevel level, BotMind mind) {
    if (!state.takesPart(bot) || state.pass() == null) {
      return Optional.empty();
    }
    Pass pass = state.currentPass();
    return switch (state.phase()) {
      case Clue clue when bot.equals(state.atClue()) -> clue(state, pass, bot, level, mind, clue);
      case Voting voting
          when state.validVotes().stream().noneMatch(vote -> vote.voter().equals(bot)) ->
          Optional.of(vote(state, pass, bot, level, mind, voting));
      case Guessing guessing when bot.equals(pass.spy()) ->
          guess(state, pass, bot, level, mind, guessing);
      default -> Optional.empty();
    };
  }

  private static Optional<BotMove> clue(
      UndercoverRound state, Pass pass, Nickname bot, BotLevel level, BotMind mind, Clue clue) {
    String word = pass.wordOf(bot);
    String task =
        """
        Du bist dran. Gib einen neuen Hinweis auf dein Wort: ein bis drei Wörter, höchstens 30 \
        Zeichen, ohne dein Wort oder einen Teil davon, nicht zu deutlich und anders als die \
        bisherigen. Antworte nur mit dem Hinweis.\
        """;
    Optional<String> reply =
        mind.thought(new BotQuestion(level, GAME, situation(state, pass, word), task));
    Instant start = clue.timeLimit().start();
    Instant latest = clue.timeLimit().end().minusSeconds(1);
    return reply
        .map(ThinkingBots::clean)
        .map(text -> ThinkingBots.shortened(text, 30))
        .filter(text -> !text.isEmpty() && !UndercoverWordText.contains(text, word))
        .map(text ->
            new BotMove(
                RoundAction.ANSWER,
                new RoundInput(text, null),
                ThinkingBots.thoughtAt(level, start, latest)));
  }

  private static BotMove vote(
      UndercoverRound state, Pass pass, Nickname bot, BotLevel level, BotMind mind, Voting voting) {
    List<Nickname> suspects =
        state.remainingPlayers().stream().filter(player -> !player.equals(bot)).toList();
    String task =
        """
        Stimme ab: Wer ist am ehesten der Spion, also wessen Hinweise passen am wenigsten zu \
        deinem Wort? Bedenke, dass auch du der Spion sein könntest. Antworte nur mit dem Namen, \
        einer von: %s.\
        """
            .formatted(names(suspects));
    Optional<String> reply =
        mind.thought(new BotQuestion(level, GAME, situation(state, pass, pass.wordOf(bot)), task));
    Instant start = voting.timeLimit().start();
    Instant latest = voting.timeLimit().end().minusSeconds(1);
    Optional<Nickname> named =
        reply.flatMap(answer ->
            suspects.stream()
                .filter(suspect -> ThinkingBots.clean(answer).equalsIgnoreCase(suspect.value()))
                .findFirst()
                .or(() ->
                    suspects.stream()
                        .filter(
                            suspect -> answer.toLowerCase().contains(suspect.value().toLowerCase()))
                        .findFirst()));
    Nickname suspect =
        named.orElseGet(
            () -> BotDice.of(level, "undercover-vote", pass.number(), bot.value()).oneOf(suspects));
    Instant at =
        named.isPresent()
            ? ThinkingBots.thoughtAt(level, start, latest)
            : ThinkingBots.giveUpAt(start, latest);
    return new BotMove(
        RoundAction.SUGGEST, new RoundInput(null, state.numbered().indexOf(suspect)), at);
  }

  private static Optional<BotMove> guess(
      UndercoverRound state,
      Pass pass,
      Nickname bot,
      BotLevel level,
      BotMind mind,
      Guessing guessing) {
    String task =
        """
        Du wurdest als Spion enttarnt. Dein Wort war "%s". Welches ähnliche Wort hatten die \
        anderen? Antworte nur mit diesem einen Wort.\
        """
            .formatted(pass.wordOf(bot));
    Optional<String> reply =
        mind.thought(new BotQuestion(level, GAME, situation(state, pass, pass.wordOf(bot)), task));
    Instant start = guessing.timeLimit().start();
    Instant latest = guessing.timeLimit().end().minusSeconds(1);
    return reply
        .map(ThinkingBots::clean)
        .filter(text -> !text.isEmpty())
        .map(text ->
            new BotMove(
                RoundAction.SUGGEST,
                new RoundInput(ThinkingBots.shortened(text, 40), null),
                ThinkingBots.thoughtAt(level, start, latest)));
  }

  private static String situation(UndercoverRound state, Pass pass, String word) {
    String clues =
        pass.clues().stream()
            .flatMap(List::stream)
            .filter(given -> given.text() != null)
            .map(given -> given.player().value() + ": " + given.text())
            .collect(Collectors.joining("\n"));
    return "Dein Wort: %s\nMitspieler: %s\nHinweise bisher:\n%s"
        .formatted(word, names(state.remainingPlayers()), clues.isEmpty() ? "noch keine" : clues);
  }

  private static String names(List<Nickname> players) {
    return players.stream().map(Nickname::value).collect(Collectors.joining(", "));
  }
}

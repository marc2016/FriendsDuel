package de.friendsduel.round.bluffgame;

import de.friendsduel.bluff.BluffQuestion;
import de.friendsduel.bluff.BluffQuestionRules;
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
import de.friendsduel.round.bluffgame.BluffPhase.Bluffing;
import de.friendsduel.round.bluffgame.BluffPhase.Voting;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A thinking bot in the bluff quiz: it makes up an answer like every player and votes for the one
 * it takes for the truth, which it is never told. Without a reply it bluffs with one of the decoys
 * of the question and votes by chance.
 */
final class BluffGameBot {

  static final String GAME =
      """
      Spiel "Bluff-Quiz": Zu einer kniffligen Quizfrage erfindet jeder Spieler eine falsche, aber \
      glaubhafte Antwort. Dann stehen alle erfundenen Antworten und die echte zur Wahl, und jeder \
      tippt auf die, die er für echt hält. Punkte gibt es für die echte Antwort und für jeden, der \
      auf den eigenen Bluff hereinfällt.\
      """;
  private static final Pattern NUMBER = Pattern.compile("\\d+");

  private BluffGameBot() {}

  static Optional<BotMove> moveOf(BluffGame state, Nickname bot, BotLevel level, BotMind mind) {
    if (!state.participates(bot)) {
      return Optional.empty();
    }
    return switch (state.phase()) {
      case Bluffing bluffing when state.bluffOf(bot).isEmpty() ->
          Optional.of(bluff(state, bot, level, mind, bluffing.timeLimit()));
      case Voting voting when state.voteOf(bot).isEmpty() -> vote(state, bot, level, mind, voting);
      default -> Optional.empty();
    };
  }

  private static BotMove bluff(
      BluffGame state, Nickname bot, BotLevel level, BotMind mind, TimeLimit timeLimit) {
    BluffQuestion question = state.question();
    String task =
        """
        Erfinde fünf verschiedene falsche Antworten, auf die andere hereinfallen, jede höchstens \
        %d Zeichen lang und so geschrieben, wie eine echte Antwort aussähe. Die richtige Antwort \
        darf nicht dabei sein. Antworte mit einer Antwort je Zeile, ohne Nummern.\
        """
            .formatted(BluffQuestionRules.MAX_LENGTH);
    Optional<String> reply =
        mind.thought(new BotQuestion(level, GAME, "Frage: " + question.question(), task));
    List<String> thoughtUp =
        reply.map(ThinkingBots::listed).orElse(List.of()).stream()
            .filter(text -> text.length() <= BluffQuestionRules.MAX_LENGTH)
            .filter(text -> !BluffGameRoundType.hitsTruth(question, text))
            .toList();
    BotDice dice = dice(state, bot, level, timeLimit);
    return BotMove.answer(
        thoughtUp.isEmpty() ? decoy(question, dice) : dice.oneOf(thoughtUp),
        moment(level, timeLimit, reply.isPresent()));
  }

  private static String decoy(BluffQuestion question, BotDice dice) {
    List<String> decoys =
        question.decoys().stream()
            .filter(decoy -> decoy.length() <= BluffQuestionRules.MAX_LENGTH)
            .filter(decoy -> !BluffGameRoundType.hitsTruth(question, decoy))
            .toList();
    return decoys.isEmpty() ? "Weiß ich nicht" : dice.oneOf(decoys);
  }

  private static Optional<BotMove> vote(
      BluffGame state, Nickname bot, BotLevel level, BotMind mind, Voting voting) {
    List<BallotAnswer> choices =
        voting.ballot().stream().filter(answer -> !answer.isBy(bot)).toList();
    if (choices.isEmpty()) {
      return Optional.empty();
    }
    String situation =
        "Frage: %s\nZur Wahl stehen, neben deinem eigenen Bluff:\n%s"
            .formatted(
                state.question().question(),
                choices.stream()
                    .map(answer -> answer.number() + ": " + answer.text())
                    .collect(Collectors.joining("\n")));
    String task = "Welche Antwort ist die echte? Antworte nur mit ihrer Nummer.";
    Optional<String> reply = mind.thought(new BotQuestion(level, GAME, situation, task));
    int choice =
        reply.stream()
            .flatMap(BluffGameBot::numbersIn)
            .filter(number -> choices.stream().anyMatch(answer -> answer.number() == number))
            .findFirst()
            .orElseGet(() -> dice(state, bot, level, voting.timeLimit()).oneOf(choices).number());
    return Optional.of(
        new BotMove(
            RoundAction.SUGGEST,
            new RoundInput(null, choice),
            moment(level, voting.timeLimit(), reply.isPresent())));
  }

  private static Stream<Integer> numbersIn(String reply) {
    Matcher numbers = NUMBER.matcher(reply);
    return numbers
        .results()
        .filter(found -> found.group().length() < 4)
        .map(found -> Integer.valueOf(found.group()));
  }

  private static BotDice dice(BluffGame state, Nickname bot, BotLevel level, TimeLimit timeLimit) {
    return BotDice.of(level, bot.value(), state.current(), timeLimit.start());
  }

  private static Instant moment(BotLevel level, TimeLimit timeLimit, boolean replied) {
    Instant latest = timeLimit.end().minusSeconds(1);
    return replied
        ? ThinkingBots.thoughtAt(level, timeLimit.start(), latest)
        : ThinkingBots.giveUpAt(timeLimit.start(), latest);
  }
}

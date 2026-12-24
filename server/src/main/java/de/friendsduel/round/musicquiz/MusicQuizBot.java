package de.friendsduel.round.musicquiz;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.musicquiz.MusicQuiz.Answering;
import de.friendsduel.round.musicquiz.MusicQuiz.Listening;
import de.friendsduel.round.musicquiz.MusicQuiz.Running;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * A bot recognises a song more often the longer the snippet is, and only then it buzzes. Now and
 * then it is mistaken and names a song that sounds alike.
 */
final class MusicQuizBot {

  private static final Duration TYPICAL_TYPING = Duration.ofSeconds(4);
  private static final Duration LISTENS_AT_LEAST = Duration.ofMillis(1200);
  private static final double[] RECOGNISED_BY_STAGE = {0.2, 0.35, 0.5, 0.7};
  private static final double MISTAKEN = 0.4;
  private static final String NO_IDEA = "Keine Ahnung";

  private MusicQuizBot() {}

  static Optional<BotMove> moveOf(MusicQuiz state, Nickname bot, BotLevel level) {
    if (!(state instanceof Running running) || !running.takesPart(bot)) {
      return Optional.empty();
    }
    return switch (running.phase()) {
      case Listening listening when !listening.guesses().lockedOut().contains(bot) ->
          buzz(listening, bot, level);
      case Answering answering when answering.player().equals(bot) ->
          Optional.of(answer(running.song(), answering, bot, level));
      default -> Optional.empty();
    };
  }

  private static Optional<BotMove> buzz(Listening listening, Nickname bot, BotLevel level) {
    Instant start = listening.timeLimit().start();
    var dice = BotDice.of(level, bot.value(), start);
    if (!dice.chance(level.hitChance() * RECOGNISED_BY_STAGE[listening.stage() - 1])) {
      return Optional.empty();
    }
    Duration snippet = Duration.ofSeconds(Stage.seconds(listening.stage()));
    return Optional.of(
        BotMove.buzz(
            dice.after(
                start.plus(LISTENS_AT_LEAST),
                snippet.dividedBy(2),
                listening.timeLimit().end().minusMillis(500))));
  }

  private static BotMove answer(QuizSong song, Answering answering, Nickname bot, BotLevel level) {
    Instant start = answering.timeLimit().start();
    var dice = BotDice.of(level, bot.value(), start);
    boolean mistaken = dice.chance((1 - level.hitChance()) * MISTAKEN);
    List<String> alike = song.confusions();
    String text = !mistaken ? song.title() : alike.isEmpty() ? NO_IDEA : dice.oneOf(alike);
    return BotMove.answer(
        text, dice.after(start, TYPICAL_TYPING, answering.timeLimit().end().minusSeconds(1)));
  }
}

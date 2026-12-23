package de.friendsduel.round.picturezoom;

import de.friendsduel.picture.PictureEntry;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.picturezoom.PictureZoom.Answering;
import de.friendsduel.round.picturezoom.PictureZoom.Playing;
import de.friendsduel.round.picturezoom.PictureZoom.Showing;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * A bot buzzes once the picture is zoomed out far enough for its level, a hard one early, an easy
 * one late, and then names the answer or, by chance, a confusion or something too general.
 */
final class PictureZoomBot {

  private static final Duration TYPICAL_TYPING = Duration.ofSeconds(3);
  private static final double CLEARER_PER_STAGE = 0.025;
  private static final String NO_IDEA = "Keine Ahnung";

  private PictureZoomBot() {}

  static Optional<BotMove> moveOf(PictureZoom state, Nickname bot, BotLevel level) {
    if (!(state instanceof Playing playing) || playing.teamOf(bot).isEmpty()) {
      return Optional.empty();
    }
    return switch (playing.phase()) {
      case Showing showing when !showing.guesses().lockedOut().contains(bot) ->
          Optional.of(buzz(playing, showing, bot, level));
      case Answering answering when answering.answerer().equals(bot) ->
          Optional.of(answer(playing, answering, bot, level));
      default -> Optional.empty();
    };
  }

  private static BotMove buzz(Playing playing, Showing showing, Nickname bot, BotLevel level) {
    var dice =
        BotDice.of(
            level,
            bot.value(),
            playing.current(),
            showing.guesses().lockedOut().size(),
            showing.zoomStartedAt());
    double from =
        switch (level) {
          case EASY -> 0.55;
          case MEDIUM, JOKER, BLUFFER -> 0.3;
          case HARD, QUIZ_ACE -> 0.12;
        };
    double shareOfZoom = from + dice.fraction() * 0.35;
    long millis = Math.round(playing.settings().secondsToFull() * 1000 * shareOfZoom);
    return BotMove.buzz(showing.zoomStartedAt().plusMillis(millis));
  }

  private static BotMove answer(
      Playing playing, Answering answering, Nickname bot, BotLevel level) {
    var dice = BotDice.of(level, bot.value(), playing.current(), answering.timeLimit().start());
    PictureEntry picture = playing.picture();
    boolean knows =
        dice.chance(Math.min(1, level.hitChance() + answering.stage() * CLEARER_PER_STAGE));
    String text = knows ? dice.oneOf(picture.accepted()) : wrongAnswer(picture, dice);
    return BotMove.answer(
        text,
        dice.after(
            answering.timeLimit().start(),
            TYPICAL_TYPING,
            answering.timeLimit().end().minusSeconds(1)));
  }

  private static String wrongAnswer(PictureEntry picture, BotDice dice) {
    List<String> wrong =
        Stream.concat(picture.confusions().stream(), picture.tooGeneral().stream()).toList();
    return wrong.isEmpty() ? NO_IDEA : dice.oneOf(wrong);
  }
}

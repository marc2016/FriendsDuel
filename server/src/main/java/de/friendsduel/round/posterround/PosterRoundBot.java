package de.friendsduel.round.posterround;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.posterround.PosterRound.Answering;
import de.friendsduel.round.posterround.PosterRound.Playing;
import de.friendsduel.round.posterround.PosterRound.Poster;
import de.friendsduel.round.posterround.PosterRound.Revealing;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * A bot buzzes once the poster is clear enough for its level, a hard one early, an easy one late,
 * and then names the title or, by chance, a wrong one.
 */
final class PosterRoundBot {

  private static final Duration TYPICAL_TYPING = Duration.ofSeconds(3);
  private static final double CLEARER_PER_STAGE = 0.03;
  private static final String NO_IDEA = "Keine Ahnung";

  private PosterRoundBot() {}

  static Optional<BotMove> moveOf(PosterRound state, Nickname bot, BotLevel level) {
    if (!(state instanceof Playing playing) || playing.teamOf(bot).isEmpty()) {
      return Optional.empty();
    }
    return switch (playing.phase()) {
      case Revealing revealing when !revealing.guesses().lockedOut().contains(bot) ->
          Optional.of(buzz(playing, revealing, bot, level));
      case Answering answering when answering.answerer().equals(bot) ->
          Optional.of(answer(playing, answering, bot, level));
      default -> Optional.empty();
    };
  }

  private static BotMove buzz(Playing playing, Revealing revealing, Nickname bot, BotLevel level) {
    var dice =
        BotDice.of(
            level,
            bot.value(),
            playing.current(),
            revealing.guesses().lockedOut().size(),
            revealing.revealStartedAt());
    double from =
        switch (level) {
          case EASY -> 0.55;
          case MEDIUM -> 0.3;
          case HARD -> 0.12;
        };
    double shareOfReveal = from + dice.fraction() * 0.35;
    long millis = Math.round(playing.settings().secondsUntilSharp() * 1000 * shareOfReveal);
    return BotMove.buzz(revealing.revealStartedAt().plusMillis(millis));
  }

  private static BotMove answer(
      Playing playing, Answering answering, Nickname bot, BotLevel level) {
    var dice =
        BotDice.of(level, bot.value(), playing.current(), answering.timeLimit().start());
    Poster poster = playing.poster();
    boolean knows =
        dice.chance(Math.min(1, level.hitChance() + answering.stage() * CLEARER_PER_STAGE));
    String title = knows ? poster.title() : wrongTitle(playing, poster, dice);
    return BotMove.answer(
        title,
        dice.after(
            answering.timeLimit().start(),
            TYPICAL_TYPING,
            answering.timeLimit().end().minusSeconds(1)));
  }

  private static String wrongTitle(Playing playing, Poster poster, BotDice dice) {
    List<String> others =
        Stream.concat(
                poster.helpTitles().stream(),
                playing.posters().stream().map(Poster::title))
            .filter(title -> !TitleMatcher.matches(title, poster.title(), poster.originalTitle()))
            .distinct()
            .toList();
    return others.isEmpty() ? NO_IDEA : dice.oneOf(others);
  }
}

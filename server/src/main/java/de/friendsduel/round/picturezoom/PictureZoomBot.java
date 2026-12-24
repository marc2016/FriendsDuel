package de.friendsduel.round.picturezoom;

import de.friendsduel.picture.PictureAnswerText;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotPicture;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.picturezoom.PictureZoom.Answering;
import de.friendsduel.round.picturezoom.PictureZoom.Guesses;
import de.friendsduel.round.picturezoom.PictureZoom.Playing;
import de.friendsduel.round.picturezoom.PictureZoom.Showing;
import de.friendsduel.round.picturezoom.commons.PictureImage;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * A bot buzzes once the picture is zoomed out far enough for its level, a hard one early, an easy
 * one late, and then names the answer or, by chance, a confusion or something too general.
 *
 * <p>A thinking bot does not know the answer: it looks at every fourth stage of the zoom, as the
 * players see it, and buzzes once the language model recognises something. Only if the model says
 * nothing at all it falls back to the rules.
 */
final class PictureZoomBot {

  private static final Duration TYPICAL_TYPING = Duration.ofSeconds(3);
  private static final double CLEARER_PER_STAGE = 0.025;
  private static final String NO_IDEA = "Keine Ahnung";

  static final String GAME =
      """
      Spiel "Bildzoom": Ein Bild zeigt erst nur einen winzigen Ausschnitt und zoomt dann langsam \
      heraus. Wer es erkennt, nennt möglichst genau, was darauf ist. Ein falscher oder zu \
      allgemeiner Tipp sperrt für dieses Bild.\
      """;
  private static final int STAGES_BETWEEN_LOOKS = 4;
  private static final String UNCLEAR = "UNKLAR";

  private PictureZoomBot() {}

  static Optional<BotMove> thinkingMoveOf(
      PictureZoom state,
      Nickname bot,
      BotLevel level,
      BotMind mind,
      PictureZoomRoundType.Shown shown) {
    Optional<BotMove> byRules = moveOf(state, bot, level);
    if (byRules.isEmpty() || !(state instanceof Playing playing)) {
      return Optional.empty();
    }
    return switch (playing.phase()) {
      case Showing showing -> {
        Duration untilFirstLook = zoomedUntil(playing, STAGES_BETWEEN_LOOKS);
        Looks looks = looksUntil(playing, showing.stage(), showing.guesses(), level, mind, shown);
        if (looks.recognised().isPresent()) {
          yield Optional.of(BotMove.buzz(showing.zoomStartedAt().plus(untilFirstLook)));
        }
        Instant givenUp = showing.zoomStartedAt().plus(untilFirstLook).plus(ThinkingBots.PATIENCE);
        yield looks.answered()
            ? Optional.empty()
            : byRules.map(move -> BotMove.buzz(later(move.at(), givenUp)));
      }
      case Answering answering ->
          looksUntil(playing, answering.stage(), answering.guesses(), level, mind, shown)
              .recognised()
              .map(name -> BotMove.answer(name, byRules.get().at()))
              .or(() -> byRules);
      default -> Optional.empty();
    };
  }

  /** What came of the looks so far: whether there was any reply, and the newest thing named. */
  private record Looks(boolean answered, Optional<String> recognised) {}

  private static Looks looksUntil(
      Playing playing,
      int stage,
      Guesses guesses,
      BotLevel level,
      BotMind mind,
      PictureZoomRoundType.Shown shown) {
    List<String> replies =
        IntStream.rangeClosed(1, stage / STAGES_BETWEEN_LOOKS)
            .mapToObj(look -> lookAt(playing.picture(), look * STAGES_BETWEEN_LOOKS, level, shown))
            .flatMap(question -> mind.thought(question).stream())
            .map(ThinkingBots::clean)
            .toList();
    return new Looks(
        !replies.isEmpty(),
        replies.reversed().stream()
            .filter(name -> !name.isEmpty() && !name.toUpperCase(Locale.GERMAN).contains(UNCLEAR))
            .filter(name -> name.length() <= PictureZoomRoundType.MAX_ANSWER_LENGTH)
            .filter(name -> !namedAlready(guesses, name))
            .findFirst());
  }

  private static BotQuestion lookAt(
      PictureEntry picture, int stage, BotLevel level, PictureZoomRoundType.Shown shown) {
    String task =
        """
        Was zeigt das ganze Bild vermutlich? Antworte nur mit der Bezeichnung auf Deutsch, ein \
        bis drei Wörter, so genau wie möglich, also "Igel" statt "Tier". Bist du dir noch nicht \
        ziemlich sicher, antworte nur mit %s.\
        """
            .formatted(UNCLEAR);
    PictureImage image = PictureZoomRoundType.imageOf(picture, stage);
    return new BotQuestion(level, GAME, "Du siehst den Ausschnitt, den alle gerade sehen.", task)
        .showing(
            new BotPicture(
                image.toString(), "image/jpeg", () -> shown.jpegOf(image).orElseThrow()));
  }

  private static boolean namedAlready(Guesses guesses, String name) {
    String wanted = PictureAnswerText.normalized(name);
    return guesses.wrongAnswers().stream()
        .anyMatch(wrong -> PictureAnswerText.normalized(wrong.text()).equals(wanted));
  }

  private static Duration zoomedUntil(Playing playing, int stage) {
    return ZoomStages.stageDuration(playing.settings().secondsToFull()).multipliedBy(stage);
  }

  private static Instant later(Instant one, Instant other) {
    return one.isAfter(other) ? one : other;
  }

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

package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.Sheet;
import de.friendsduel.drawing.StrokePiece;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotPicture;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.drawingguess.PicturePhase.Drawing;
import de.friendsduel.round.drawingguess.PicturePhase.Preparing;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * A thinking bot in the drawing game. As drawer it has the model write the whole drawing down while
 * it prepares and then draws it stroke by stroke. As guesser it looks at the picture after the 1st,
 * 3rd, 6th, 10th … stroke, so that a drawing costs few questions, and works through the tips it
 * gets. Without a reply it draws a question mark or does not guess.
 */
final class DrawingGuessBot {

  static final String GAME =
      """
      Spiel "Zeichnen & Raten": Ein Spieler zeichnet einen geheimen Begriff, die anderen sehen \
      jeden Strich sofort und raten den Begriff.\
      """;
  private static final Duration BEFORE_THE_FIRST_STROKE = Duration.ofSeconds(1);
  private static final Duration BETWEEN_STROKES = Duration.ofMillis(1800);
  private static final Duration BEFORE_THE_FIRST_GUESS = Duration.ofSeconds(3);
  private static final Duration BETWEEN_GUESSES = Duration.ofSeconds(5);

  // The most looks at one drawing: the last after its 55th stroke.
  private static final int MAX_LOOKS = 10;

  private DrawingGuessBot() {}

  static Optional<BotMove> moveOf(DrawingGuess state, Nickname bot, BotLevel level, BotMind mind) {
    return switch (state.phase()) {
      case Preparing preparing when preparing.drawer().equals(bot) ->
          mind.thought(drawingOf(state, level))
              .map(ready ->
                  new BotMove(
                      RoundAction.DRAW,
                      new RoundInput(null, DrawingGuessRoundType.GO),
                      ThinkingBots.thoughtAt(
                          level, preparing.timeLimit().start(), latest(preparing.timeLimit()))));
      case Drawing drawing when drawing.drawer().equals(bot) ->
          draw(state, level, mind, drawing.timeLimit());
      case Drawing drawing when state.mayGuess(bot, drawing) ->
          guess(state, bot, level, mind, drawing.timeLimit());
      default -> Optional.empty();
    };
  }

  private static BotQuestion drawingOf(DrawingGuess state, BotLevel level) {
    String task =
        """
        Zeichne den Begriff so einfach und eindeutig, dass ihn andere erkennen, mit 6 bis 20 \
        Formen, das Wichtigste zuerst. Das Blatt ist 1000 breit und 750 hoch, 0,0 ist oben links. \
        Nutze das Blatt gut aus. Keine Buchstaben, keine Ziffern, keine Wörter im Bild. Antworte \
        mit einer Form je Zeile, genau so:
        schwarz linie 100,200 300,400 350,420
        rot ellipse 500,375 80,60
        Eine Linie verbindet ihre Punkte, eine Ellipse hat Mittelpunkt und die beiden Radien. \
        Farben: schwarz, rot, blau, grün, gelb, braun.\
        """;
    return new BotQuestion(
            level, GAME, "Du zeichnest den Begriff: " + state.picture().term().term(), task)
        .withLongestReply(6000);
  }

  private static Optional<BotMove> draw(
      DrawingGuess state, BotLevel level, BotMind mind, TimeLimit timeLimit) {
    int drawn = state.sheet().strokes().size();
    List<StrokePiece> thoughtUp =
        mind.thought(drawingOf(state, level)).map(BotSketch::strokesOf).orElse(List.of());
    List<StrokePiece> strokes = thoughtUp.isEmpty() ? BotSketch.QUESTION_MARK : thoughtUp;
    if (drawn >= strokes.size()) {
      return Optional.empty();
    }
    Instant first =
        thoughtUp.isEmpty()
            ? ThinkingBots.giveUpAt(timeLimit.start(), latest(timeLimit))
            : timeLimit.start().plus(BEFORE_THE_FIRST_STROKE);
    Instant at = first.plus(BETWEEN_STROKES.multipliedBy(drawn));
    return at.isAfter(latest(timeLimit))
        ? Optional.empty()
        : Optional.of(
            new BotMove(RoundAction.DRAW, new RoundInput(strokes.get(drawn).text(), null), at));
  }

  private static Optional<BotMove> guess(
      DrawingGuess state, Nickname bot, BotLevel level, BotMind mind, TimeLimit timeLimit) {
    Instant at =
        state.guesses().stream()
            .filter(guess -> guess.player().equals(bot))
            .map(Guess::at)
            .filter(Objects::nonNull)
            .reduce((earlier, later) -> later)
            .map(last -> last.plus(BETWEEN_GUESSES))
            .orElse(timeLimit.start().plus(BEFORE_THE_FIRST_GUESS));
    if (at.isAfter(latest(timeLimit))) {
      return Optional.empty();
    }
    // The look before the newest helps out while the reply to the newest is still on its way.
    int newest = looksAt(state.sheet());
    return Stream.of(newest, newest - 1)
        .filter(look -> look > 0)
        .flatMap(look -> mind.thought(lookAt(state.sheet(), look, level)).stream())
        .flatMap(reply -> ThinkingBots.listed(reply).stream())
        .filter(tip -> tip.length() <= DrawingGuessRoundType.MAX_GUESS_LENGTH)
        .filter(tip -> !guessedAlready(state, tip))
        .findFirst()
        .map(tip -> BotMove.answer(tip, at));
  }

  // The last stroke may still grow, so only those before it count.
  private static int looksAt(Sheet sheet) {
    int finished = sheet.strokes().size() - 1;
    int looks = 0;
    while (looks < MAX_LOOKS && strokesOfLook(looks + 1) <= finished) {
      looks++;
    }
    return looks;
  }

  private static int strokesOfLook(int look) {
    return look * (look + 1) / 2;
  }

  private static BotQuestion lookAt(Sheet sheet, int look, BotLevel level) {
    List<StrokePiece> strokes = sheet.strokes().subList(0, strokesOfLook(look));
    String task =
        """
        Das Bild zeigt die Zeichnung bis jetzt, sie ist vielleicht noch nicht fertig. Welcher \
        Begriff ist es? Nenne drei verschiedene Tipps auf Deutsch, je ein oder zwei Wörter, den \
        wahrscheinlichsten zuerst. Antworte mit einem Tipp je Zeile, ohne Nummern.\
        """;
    return new BotQuestion(level, GAME, "Du rätst mit.", task)
        .showing(
            new BotPicture(
                look + "/" + strokes.hashCode(), "image/png", () -> SheetPicture.pngOf(strokes)));
  }

  private static boolean guessedAlready(DrawingGuess state, String tip) {
    String wanted = GuessWords.together(tip);
    return state.guesses().stream()
        .anyMatch(guess -> GuessWords.together(guess.text()).equals(wanted));
  }

  private static Instant latest(TimeLimit timeLimit) {
    return timeLimit.end().minusSeconds(1);
  }
}

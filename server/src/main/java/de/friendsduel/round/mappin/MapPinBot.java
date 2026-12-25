package de.friendsduel.round.mappin;

import de.friendsduel.places.MapPoint;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.mappin.MapPinPhase.Pinning;
import java.time.Duration;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * A bot knows the place and pins beside it: the higher its level, the closer. A thinking bot does
 * not know it: the language model names the coordinates, and only without a usable reply it falls
 * back to the rules.
 */
final class MapPinBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(9);

  /** Times the spread of the level: an easy bot is up to 225 km off, a hard one up to 30. */
  private static final double WIDEST_MISS_KM = 500;

  private static final String GAME =
      """
      Spiel "Wo liegt das?": Alle stecken eine Nadel in eine Deutschlandkarte ohne Ortsnamen, und \
      wer dem gesuchten Ort am nächsten ist, bekommt Punkte.\
      """;

  private static final Pattern COORDINATES =
      Pattern.compile("(\\d{2}\\.\\d+)\\D+?(\\d{1,2}\\.\\d+)");

  private MapPinBot() {}

  static Optional<BotMove> moveOf(MapPin state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Pinning pinning)
        || !state.participates(bot)
        || state.hasLocked(bot)) {
      return Optional.empty();
    }
    var limit = pinning.timeLimit();
    var dice = BotDice.of(level, bot.value(), state.current(), limit.start());
    MapPoint guess = guessOf(state.place().point(), level, dice);
    return Optional.of(
        BotMove.answer(
            guess.text(),
            dice.after(limit.start(), TYPICAL_THINKING, limit.end().minusSeconds(1))));
  }

  static MapPoint guessOf(MapPoint place, BotLevel level, BotDice dice) {
    return place.away(
        dice.fraction() * level.spread() * WIDEST_MISS_KM, dice.fraction() * 2 * Math.PI);
  }

  static Optional<BotMove> thinkingMoveOf(
      MapPin state, Nickname bot, BotLevel level, BotMind mind) {
    return moveOf(state, bot, level)
        .map(byRules -> {
          String situation =
              "Du heißt %s.\nGesucht: %s".formatted(bot.value(), state.place().question());
          String task =
              "Wo liegt das? Antworte nur mit Breite und Länge in Grad, etwa: 51.31, 9.48";
          return mind.thought(new BotQuestion(level, GAME, situation, task))
              .flatMap(MapPinBot::pointIn)
              .map(point -> BotMove.answer(point.text(), byRules.at()))
              .orElseGet(() -> {
                var limit = ((Pinning) state.phase()).timeLimit();
                return new BotMove(
                    byRules.action(),
                    byRules.input(),
                    ThinkingBots.giveUpAt(limit.start(), limit.end().minusSeconds(1)));
              });
        });
  }

  static Optional<MapPoint> pointIn(String reply) {
    Matcher numbers = COORDINATES.matcher(reply);
    return numbers.find()
        ? Optional.of(
                new MapPoint(
                    Double.parseDouble(numbers.group(1)), Double.parseDouble(numbers.group(2))))
            .filter(MapPoint::isOnTheMap)
        : Optional.empty();
  }
}

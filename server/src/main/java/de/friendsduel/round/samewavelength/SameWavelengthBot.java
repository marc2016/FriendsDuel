package de.friendsduel.round.samewavelength;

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
import de.friendsduel.round.samewavelength.WavelengthPhase.Adjusting;
import de.friendsduel.round.samewavelength.WavelengthPhase.Hinting;
import de.friendsduel.round.samewavelength.WavelengthPhase.LastCall;
import de.friendsduel.wavelength.HintRules;
import de.friendsduel.wavelength.WavelengthScale;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * A bot as giver takes the example of the scale that lies closest to the target; as guesser it
 * lands near the target as often as its level hits. The other team's bots tip a side only once the
 * pointers stand still. A thinking bot asks the language model for hints and positions and falls
 * back on these rules without a usable reply.
 */
final class SameWavelengthBot {

  static final String GAME =
      """
      Spiel "Gleiche Welle": Eine Skala geht von 0 (linkes Ende) bis 100 (rechtes Ende). Einer \
      kennt das Ziel auf der Skala und gibt einen Hinweis, der genau dorthin passt. Die anderen \
      schätzen, wo der Hinweis auf der Skala liegt.\
      """;
  private static final Duration BEFORE_A_HINT = Duration.ofSeconds(9);
  private static final Duration BEFORE_A_POINTER = Duration.ofSeconds(11);
  private static final Duration BEFORE_A_TIP = Duration.ofSeconds(4);
  private static final int CLOSE = 7;
  private static final int FAR = 30;
  private static final Pattern NUMBER = Pattern.compile("\\d{1,3}");

  private SameWavelengthBot() {}

  static Optional<BotMove> moveOf(SameWavelength state, Nickname bot, BotLevel level) {
    return switch (state.phase()) {
      case Hinting hinting when state.is(bot, WavelengthRole.GIVER) ->
          Optional.of(
              BotMove.suggest(
                  exampleFor(state.scale(), state.target()),
                  after(state, bot, level, hinting.timeLimit(), BEFORE_A_HINT)));
      case Adjusting adjusting when isSettingAPointer(state, bot) ->
          Optional.of(
              locking(
                  guess(state, bot, level),
                  after(state, bot, level, adjusting.timeLimit(), BEFORE_A_POINTER)));
      case LastCall lastCall when isToTip(state, bot) ->
          Optional.of(
              tipping(
                  tip(state, bot, level),
                  after(state, bot, level, lastCall.timeLimit(), BEFORE_A_TIP)));
      default -> Optional.empty();
    };
  }

  static Optional<BotMove> thinkingMoveOf(
      SameWavelength state, Nickname bot, BotLevel level, BotMind mind) {
    return switch (state.phase()) {
      case Hinting hinting when state.is(bot, WavelengthRole.GIVER) -> {
        WavelengthScale scale = state.scale();
        yield mind.thought(hintsFor(scale, state.target(), level))
            .flatMap(reply ->
                ThinkingBots.listed(reply).stream()
                    .filter(
                        hint -> HintRules.problemWith(hint, scale.left(), scale.right()).isEmpty())
                    .findFirst())
            .map(hint ->
                BotMove.suggest(hint, after(state, bot, level, hinting.timeLimit(), BEFORE_A_HINT)))
            .or(() -> givingUp(moveOf(state, bot, level), hinting.timeLimit()));
      }
      case Adjusting adjusting when isSettingAPointer(state, bot) -> {
        OptionalInt believed = believed(state, level, mind);
        yield believed.isPresent()
            ? Optional.of(
                locking(
                    believed.getAsInt(),
                    after(state, bot, level, adjusting.timeLimit(), BEFORE_A_POINTER)))
            : givingUp(moveOf(state, bot, level), adjusting.timeLimit());
      }
      case Adjusting adjusting when state.is(bot, WavelengthRole.OPPONENT) -> {
        // Asked early, so that the answer is there once the pointers stand still.
        believed(state, level, mind);
        yield Optional.empty();
      }
      case LastCall lastCall when isToTip(state, bot) -> {
        OptionalInt believed = believed(state, level, mind);
        int middle = Dial.middle(state.running().pointers()).orElse(Dial.LAST / 2);
        yield believed.isPresent() && believed.getAsInt() != middle
            ? Optional.of(
                tipping(
                    Dial.side(believed.getAsInt(), middle).orElseThrow(),
                    after(state, bot, level, lastCall.timeLimit(), BEFORE_A_TIP)))
            : givingUp(moveOf(state, bot, level), lastCall.timeLimit());
      }
      default -> Optional.empty();
    };
  }

  /** The examples lie at 10, 30, 50, 70 and 90. */
  static String exampleFor(WavelengthScale scale, int target) {
    return scale.hints().get(Math.min(target / 20, scale.hints().size() - 1));
  }

  private static int guess(SameWavelength state, Nickname bot, BotLevel level) {
    BotDice dice = dice(state, bot, level);
    int away =
        dice.hits()
            ? (int) Math.round(dice.fraction() * CLOSE)
            : CLOSE + (int) Math.round(dice.fraction() * (FAR - CLOSE));
    int position = state.target() + (dice.chance(0.5) ? away : -away);
    return Math.clamp(position, Dial.FIRST, Dial.LAST);
  }

  private static WavelengthSide tip(SameWavelength state, Nickname bot, BotLevel level) {
    BotDice dice = dice(state, bot, level);
    boolean right = dice.hits();
    WavelengthSide side =
        Dial.middle(state.running().pointers()).stream()
            .mapToObj(middle -> Dial.side(state.target(), middle))
            .flatMap(Optional::stream)
            .findFirst()
            .orElse(WavelengthSide.LEFT);
    if (right) {
      return side;
    }
    return side == WavelengthSide.LEFT ? WavelengthSide.RIGHT : WavelengthSide.LEFT;
  }

  private static BotQuestion hintsFor(WavelengthScale scale, int target, BotLevel level) {
    String task =
        """
        Schreib drei kurze Hinweise, die genau an diese Stelle der Skala passen, den besten \
        zuerst, jeden höchstens 40 Zeichen lang: Dinge, Tätigkeiten oder Situationen aus dem \
        Alltag, freundlich und ohne ernste Themen. Verboten sind Zahlen und die Wörter an den \
        Enden der Skala. Antworte mit einem Hinweis je Zeile, ohne Nummern.\
        """;
    return new BotQuestion(level, GAME, ends(scale) + "\nDas Ziel liegt bei " + target + ".", task);
  }

  private static OptionalInt believed(SameWavelength state, BotLevel level, BotMind mind) {
    String situation = ends(state.scale()) + "\nDer Hinweis: " + state.running().hint();
    return mind
        .thought(
            new BotQuestion(
                level,
                GAME,
                situation,
                "Wo liegt der Hinweis auf der Skala? Antworte nur mit einer Zahl von 0 bis 100."))
        .stream()
        .map(NUMBER::matcher)
        .filter(Matcher::find)
        .mapToInt(found -> Integer.parseInt(found.group()))
        .filter(position -> position <= Dial.LAST)
        .findFirst();
  }

  private static String ends(WavelengthScale scale) {
    return "Links bei 0: %s\nRechts bei 100: %s".formatted(scale.left(), scale.right());
  }

  private static boolean isSettingAPointer(SameWavelength state, Nickname bot) {
    return state.is(bot, WavelengthRole.GUESSER) && !state.running().hasLocked(bot);
  }

  private static boolean isToTip(SameWavelength state, Nickname bot) {
    return state.is(bot, WavelengthRole.OPPONENT) && !state.running().hasTipped(bot);
  }

  private static BotMove locking(int position, Instant at) {
    return new BotMove(
        RoundAction.SUGGEST, new RoundInput(SameWavelengthRoundType.LOCK, position), at);
  }

  private static BotMove tipping(WavelengthSide side, Instant at) {
    return BotMove.suggest(
        side == WavelengthSide.LEFT ? SameWavelengthRoundType.LEFT : SameWavelengthRoundType.RIGHT,
        at);
  }

  private static Optional<BotMove> givingUp(Optional<BotMove> byRules, TimeLimit time) {
    return byRules.map(move ->
        new BotMove(
            move.action(), move.input(), ThinkingBots.giveUpAt(time.start(), latest(time))));
  }

  private static Instant after(
      SameWavelength state, Nickname bot, BotLevel level, TimeLimit time, Duration typical) {
    return BotDice.of(level, "time", bot.value(), state.running().slot(), time.start())
        .after(time.start(), typical, latest(time));
  }

  private static BotDice dice(SameWavelength state, Nickname bot, BotLevel level) {
    return BotDice.of(level, bot.value(), state.running().slot(), state.scale().id());
  }

  private static Instant latest(TimeLimit time) {
    return time.end().minusSeconds(1);
  }
}

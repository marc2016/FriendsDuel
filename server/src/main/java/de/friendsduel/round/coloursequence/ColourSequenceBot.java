package de.friendsduel.round.coloursequence;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Repeating;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

/**
 * A bot taps the sequence field by field. The longer the sequence, the more likely it mixes up a
 * field, a weak bot sooner than a strong one.
 */
final class ColourSequenceBot {

  private static final Duration TYPICAL_START = Duration.ofMillis(900);
  private static final Duration TYPICAL_GAP = Duration.ofMillis(480);
  private static final double MIX_UP_PER_FIELD = 0.016;

  /** So many fields everybody keeps in mind. */
  private static final int EASY_TO_KEEP = 2;

  private ColourSequenceBot() {}

  static Optional<BotMove> moveOf(ColourSequence state, Nickname bot, BotLevel level) {
    PlayerRun run = state.runs().get(bot.value());
    if (!(state.phase() instanceof Repeating repeating) || run == null || !run.in() || run.done()) {
      return Optional.empty();
    }
    Instant from = run.lastTapAt() == null ? repeating.timeLimit().start() : run.lastTapAt();
    var dice = BotDice.of(level, bot.value(), repeating.length(), run.taps(), from);
    Instant at =
        dice.after(
            from,
            run.lastTapAt() == null ? TYPICAL_START : TYPICAL_GAP,
            repeating.timeLimit().end().minusMillis(200));
    Pad right = state.sequence().get(run.taps());
    double mixUp = MIX_UP_PER_FIELD * (1 - level.hitChance()) * (repeating.length() - EASY_TO_KEEP);
    Pad tapped = dice.chance(mixUp) ? dice.oneOf(otherThan(right)) : right;
    return Optional.of(
        new BotMove(
            RoundAction.SUGGEST,
            new RoundInput(String.valueOf(run.taps() + 1), tapped.ordinal()),
            at));
  }

  private static List<Pad> otherThan(Pad right) {
    return Arrays.stream(Pad.values()).filter(pad -> pad != right).toList();
  }
}

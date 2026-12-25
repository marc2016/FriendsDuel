package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

/**
 * The chance of a bot, drawn from what identifies the moment in the round. The same moment gives
 * the same draws, so that a round type can be asked for the move of a bot as often as needed and
 * always gets the same answer.
 */
public final class BotDice {

  private final Random random;
  private final BotLevel level;

  private BotDice(Random random, BotLevel level) {
    this.random = random;
    this.level = level;
  }

  /** Dice for this bot at the moment named by the parts, such as the question and its start. */
  public static BotDice of(BotLevel level, Object... moment) {
    return new BotDice(new Random(spread(Arrays.deepHashCode(moment))), level);
  }

  // Moments that differ only in a count have hashes next to each other, and Random starts with
  // nearly the same draw for those: a bot would do the same over and over. This is the finalizer
  // of MurmurHash3, which changes about half of all bits for every changed bit.
  private static long spread(long hash) {
    long mixed = (hash ^ (hash >>> 33)) * 0xff51afd7ed558ccdL;
    mixed = (mixed ^ (mixed >>> 33)) * 0xc4ceb9fe1a85ec53L;
    return mixed ^ (mixed >>> 33);
  }

  /** Whether the bot hits this time, by the chance of its level. */
  public boolean hits() {
    return random.nextDouble() < level.hitChance();
  }

  /** Whether something with this chance happens. */
  public boolean chance(double probability) {
    return random.nextDouble() < probability;
  }

  public <T> T oneOf(List<T> choices) {
    return choices.get(random.nextInt(choices.size()));
  }

  /** A number between 0 inclusive and 1 exclusive. */
  public double fraction() {
    return random.nextDouble();
  }

  /**
   * A moment after {@code from}, about {@code typical} later for a medium bot, faster or slower by
   * the level and a little by chance, but never later than {@code latest}.
   */
  public Instant after(Instant from, Duration typical, Instant latest) {
    long millis = Math.round(typical.toMillis() * level.slowness() * (0.7 + 0.6 * fraction()));
    Instant at = from.plusMillis(Math.max(millis, 300));
    return at.isAfter(latest) ? latest : at;
  }
}

package de.friendsduel.round.hotpotato;

import de.friendsduel.room.Nickname;
import java.time.Duration;
import java.util.List;
import java.util.SplittableRandom;

/**
 * Every draw of a round comes from its seed, the number of the pass and the number of throws and
 * jumps in the pass, so a restart draws nothing anew.
 */
final class PotatoDraw {

  private PotatoDraw() {}

  private static SplittableRandom randomFor(long seed, int pass, int jumps) {
    return new SplittableRandom(seed * 31L + pass * 1_000_003L + jumps * 7_919L);
  }

  /** Who holds the potato when the pass begins. */
  static Nickname starter(long seed, int pass, List<Nickname> players) {
    return players.get(randomFor(seed, pass, -1).nextInt(players.size()));
  }

  /** How long the potato lasts in this pass, kept on the server only. */
  static Duration fuse(long seed, int pass) {
    SplittableRandom random = randomFor(seed, pass, -2);
    long steps =
        HotPotatoRules.LONGEST_FUSE.minus(HotPotatoRules.SHORTEST_FUSE).toMillis()
            / HotPotatoRules.FUSE_STEP.toMillis();
    return HotPotatoRules.SHORTEST_FUSE.plus(
        HotPotatoRules.FUSE_STEP.multipliedBy(random.nextLong(steps + 1)));
  }

  /** Where the potato jumps on its own after the given number of throws and jumps. */
  static Nickname target(long seed, int pass, int jumps, List<Nickname> candidates) {
    return candidates.get(randomFor(seed, pass, jumps).nextInt(candidates.size()));
  }
}

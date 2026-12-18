package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import java.util.List;
import java.util.SplittableRandom;
import org.jspecify.annotations.Nullable;

/** Draws the spy of a pass from the round's seed, never the spy of the pass before. */
final class SpyDraw {

  private static final long GOLDEN_GAMMA = 0x9E3779B97F4A7C15L;

  private SpyDraw() {}

  static Nickname spyOf(long seed, int pass, List<Nickname> players, @Nullable Nickname spyBefore) {
    List<Nickname> candidates =
        players.size() > 1 && spyBefore != null
            ? players.stream().filter(player -> !player.equals(spyBefore)).toList()
            : players;
    SplittableRandom random = new SplittableRandom(seed + GOLDEN_GAMMA * (pass + 1));
    return candidates.get(random.nextInt(candidates.size()));
  }
}

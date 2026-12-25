package de.friendsduel.round.pixelsnakes;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/** Lays the missing coins on free places, by chance that depends only on the seed and the tick. */
final class Coins {

  private static final double FROM_THE_WALL = 24;
  private static final double FROM_OTHERS = 30;

  /** After so many places that were not free, the coin lies wherever chance has put it. */
  private static final int TRIES = 20;

  private Coins() {}

  static List<Spot> filledUp(
      List<Spot> coins, List<Snake> snakes, int wanted, Arena arena, long seed, int tick) {
    if (coins.size() >= wanted) {
      return coins;
    }
    Random random = new Random(seed * 31 + tick);
    List<Spot> all = new ArrayList<>(coins);
    while (all.size() < wanted) {
      Spot place = anywhere(arena, random);
      for (int tried = 1; tried < TRIES && !isFree(place, all, snakes); tried++) {
        place = anywhere(arena, random);
      }
      all.add(place);
    }
    return List.copyOf(all);
  }

  private static Spot anywhere(Arena arena, Random random) {
    return new Spot(
        Math.round(FROM_THE_WALL + random.nextDouble() * (arena.width() - 2 * FROM_THE_WALL)),
        Math.round(FROM_THE_WALL + random.nextDouble() * (arena.height() - 2 * FROM_THE_WALL)));
  }

  private static boolean isFree(Spot place, List<Spot> coins, List<Snake> snakes) {
    return coins.stream().allMatch(coin -> coin.distanceTo(place) > FROM_OTHERS)
        && snakes.stream()
            .flatMap(snake -> snake.trail().stream())
            .allMatch(body -> body.distanceTo(place) > FROM_OTHERS);
  }
}

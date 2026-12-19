package de.friendsduel.round.pixelsnakes;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;

/** Lays the missing coins on free places, by chance that depends only on the seed and the step. */
final class Coins {

  private Coins() {}

  static List<Integer> filledUp(
      List<Integer> coins, Set<Integer> taken, int wanted, int places, long seed, int step) {
    if (coins.size() >= wanted) {
      return coins;
    }
    Set<Integer> used = new HashSet<>(taken);
    used.addAll(coins);
    List<Integer> free = new ArrayList<>();
    for (int place = 0; place < places; place++) {
      if (!used.contains(place)) {
        free.add(place);
      }
    }
    Random random = new Random(seed * 31 + step);
    List<Integer> all = new ArrayList<>(coins);
    while (all.size() < wanted && !free.isEmpty()) {
      all.add(free.remove(random.nextInt(free.size())));
    }
    return List.copyOf(all);
  }
}

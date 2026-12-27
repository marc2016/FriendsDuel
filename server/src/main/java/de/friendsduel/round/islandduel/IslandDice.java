package de.friendsduel.round.islandduel;

import java.util.Random;

/** The two dice of a round. */
public record IslandDice(int first, int second) {

  static IslandDice of(long seed, int round) {
    // The seeds of neighbouring rounds must not be neighbours, else their dice look alike.
    Random random = new Random(seed * 31 + round * 0x9E3779B97F4A7C15L);
    return new IslandDice(
        1 + random.nextInt(IslandRules.SIDES), 1 + random.nextInt(IslandRules.SIDES));
  }

  /** How often a field with this number yields; twice when both dice show it. */
  int times(int number) {
    return (first == number ? 1 : 0) + (second == number ? 1 : 0);
  }
}

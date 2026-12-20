package de.friendsduel.round.blindstopwatch;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

/** The targets of all heats of a round, in seconds, drawn once at its start. */
final class Targets {

  static final List<Integer> CHANGING_TARGETS = List.of(7, 10, 15);

  private Targets() {}

  /** The same target setting, seed and count always give the same list. */
  static List<Integer> of(StopwatchTarget target, long seed, int rounds) {
    if (target == StopwatchTarget.TEN) {
      return List.copyOf(Collections.nCopies(rounds, 10));
    }
    Random random = new Random(seed);
    List<Integer> targets = new ArrayList<>();
    for (int heat = 0; heat < rounds; heat++) {
      List<Integer> choices = new ArrayList<>(CHANGING_TARGETS);
      if (heat > 0) {
        choices.remove(targets.get(heat - 1));
      }
      targets.add(choices.get(random.nextInt(choices.size())));
    }
    return List.copyOf(targets);
  }
}

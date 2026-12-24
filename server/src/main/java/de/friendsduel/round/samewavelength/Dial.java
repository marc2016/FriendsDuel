package de.friendsduel.round.samewavelength;

import java.util.List;
import java.util.Optional;
import java.util.OptionalInt;

/** The scale from 0 at the left end to 100 at the right end, and what lies how close. */
final class Dial {

  static final int FIRST = 0;
  static final int LAST = 100;
  // The web app draws the same zones, see zones.ts.
  static final int BULLSEYE = 4;
  static final int NEAR = 8;
  static final int EDGE = 12;
  static final int LOWEST_TARGET = 5;
  static final int HIGHEST_TARGET = 95;
  static final int BULLSEYE_POINTS = 4;

  private Dial() {}

  static int points(int target, int position) {
    int distance = Math.abs(target - position);
    if (distance <= BULLSEYE) {
      return BULLSEYE_POINTS;
    }
    if (distance <= NEAR) {
      return 3;
    }
    return distance <= EDGE ? 2 : 0;
  }

  /** The average of all pointers, halves rounded up. */
  static OptionalInt middle(List<WavelengthPointer> pointers) {
    return pointers.stream().mapToInt(WavelengthPointer::position).average().stream()
        .mapToInt(average -> (int) Math.floor(average + 0.5))
        .findFirst();
  }

  static Optional<WavelengthSide> side(int target, int position) {
    if (target == position) {
      return Optional.empty();
    }
    return Optional.of(target < position ? WavelengthSide.LEFT : WavelengthSide.RIGHT);
  }

  /** Whether more tips name the right side than the wrong one. */
  static boolean majorityIsRight(List<WavelengthTip> tips, WavelengthSide right) {
    long hits = tips.stream().filter(tip -> tip.side() == right).count();
    return hits > tips.size() - hits;
  }
}

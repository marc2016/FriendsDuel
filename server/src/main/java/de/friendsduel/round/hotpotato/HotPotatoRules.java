package de.friendsduel.round.hotpotato;

import java.time.Duration;

/** The fixed numbers of the hot potato, in one place. */
final class HotPotatoRules {

  /** The shortest fuse. */
  static final Duration SHORTEST_FUSE = Duration.ofSeconds(20);

  /** The longest fuse. */
  static final Duration LONGEST_FUSE = Duration.ofSeconds(45);

  /** The fuse is drawn in steps of this length. */
  static final Duration FUSE_STEP = Duration.ofMillis(100);

  /** Taps needed to cool the potato down before it may be thrown. */
  static final int TAPS_NEEDED = 8;

  /** A tap counts only this long after the last counted tap of the same holder. */
  static final Duration LEAST_TAP_GAP = Duration.ofMillis(80);

  /** A holder who has not thrown after this long loses the potato to a drawn opponent. */
  static final Duration LONGEST_HOLD = Duration.ofSeconds(10);

  /** How long the result of a pass stays on screen. */
  static final Duration POP_SHOWN = Duration.ofSeconds(4);

  private HotPotatoRules() {}
}

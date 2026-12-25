package de.friendsduel.round.posterround;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.Random;
import java.util.Set;

public final class Reveal {

  public static final int TILES_ACROSS = 4;
  public static final int TILES_DOWN = 6;
  public static final int TILES = TILES_ACROSS * TILES_DOWN;
  private static final float POSTER_HEIGHT_PER_WIDTH = 1.5f;
  private static final int[] BLOCKS_ACROSS = {5, 7, 9, 12, 16, 22, 30, 42, 60, 90};
  private static final int POINTS_AT_FIRST = 50;
  private static final int POINTS_WHEN_SHARP = 10;
  private static final int POINTS_WITH_HELP = 5;

  private Reveal() {}

  /** The stage at which the poster is sharp and complete: tiles appear one with each stage. */
  public static int sharpStageOf(PosterReveal reveal) {
    return reveal == PosterReveal.PIXELS ? BLOCKS_ACROSS.length : TILES - 1;
  }

  public static int stageAfter(PosterReveal reveal, Duration revealed, int secondsUntilSharp) {
    long millisUntilSharp = Duration.ofSeconds(secondsUntilSharp).toMillis();
    int sharp = sharpStageOf(reveal);
    return (int) Math.min(sharp, revealed.toMillis() * sharp / millisUntilSharp);
  }

  public static Optional<Duration> nextStageAfter(
      PosterReveal reveal, int stage, int secondsUntilSharp) {
    int sharp = sharpStageOf(reveal);
    if (stage >= sharp) {
      return Optional.empty();
    }
    long millisUntilSharp = Duration.ofSeconds(secondsUntilSharp).toMillis();
    return Optional.of(
        Duration.ofMillis(Math.ceilDiv(millisUntilSharp * (stage + 1), (long) sharp)));
  }

  public static int pointsAt(PosterReveal reveal, int stage, boolean helpShown) {
    if (helpShown) {
      return POINTS_WITH_HELP;
    }
    double revealed = (double) stage / sharpStageOf(reveal);
    return (int) Math.round(POINTS_AT_FIRST - (POINTS_AT_FIRST - POINTS_WHEN_SHARP) * revealed);
  }

  public static OptionalInt blocksAcross(PosterReveal reveal, int stage) {
    int sharp = sharpStageOf(reveal);
    return reveal != PosterReveal.TILES && stage < sharp
        ? OptionalInt.of(BLOCKS_ACROSS[stage * BLOCKS_ACROSS.length / sharp])
        : OptionalInt.empty();
  }

  public static OptionalInt blocksDown(PosterReveal reveal, int stage) {
    OptionalInt across = blocksAcross(reveal, stage);
    return across.isPresent()
        ? OptionalInt.of(Math.round(across.getAsInt() * POSTER_HEIGHT_PER_WIDTH))
        : OptionalInt.empty();
  }

  public static Set<Integer> visibleTiles(int stage, long tileSeed) {
    var order = new ArrayList<Integer>();
    for (int tile = 0; tile < TILES; tile++) {
      order.add(tile);
    }
    Collections.shuffle(order, new Random(tileSeed));
    return Set.copyOf(order.subList(0, stage + 1));
  }
}

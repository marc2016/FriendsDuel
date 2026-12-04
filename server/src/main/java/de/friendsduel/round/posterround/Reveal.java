package de.friendsduel.round.posterround;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.Random;
import java.util.Set;

public final class Reveal {

  public static final int SHARP = 10;
  public static final int TILES_ACROSS = 4;
  public static final int TILES_DOWN = 6;
  public static final int TILES = TILES_ACROSS * TILES_DOWN;
  private static final float POSTER_HEIGHT_PER_WIDTH = 1.5f;
  private static final int TILES_AT_FIRST = 2;
  private static final double MORE_TILES_PER_STAGE = 2.2;
  private static final int[] BLOCKS_ACROSS = {5, 7, 9, 12, 16, 22, 30, 42, 60, 90};
  private static final int POINTS_AT_FIRST = 50;
  private static final int POINTS_LESS_PER_STAGE = 4;
  private static final int POINTS_WITH_HELP = 5;

  private Reveal() {}

  public static int stageAfter(Duration revealed, int secondsUntilSharp) {
    return (int) Math.min(SHARP, revealed.toMillis() / stageDuration(secondsUntilSharp).toMillis());
  }

  public static Optional<Duration> nextStageAfter(int stage, int secondsUntilSharp) {
    return stage < SHARP
        ? Optional.of(stageDuration(secondsUntilSharp).multipliedBy(stage + 1))
        : Optional.empty();
  }

  public static int pointsAt(int stage) {
    return POINTS_AT_FIRST - POINTS_LESS_PER_STAGE * stage;
  }

  public static int pointsAt(int stage, boolean helpShown) {
    return helpShown ? POINTS_WITH_HELP : pointsAt(stage);
  }

  public static OptionalInt blocksAcross(int stage) {
    return stage < SHARP ? OptionalInt.of(BLOCKS_ACROSS[stage]) : OptionalInt.empty();
  }

  public static OptionalInt blocksDown(int stage) {
    OptionalInt across = blocksAcross(stage);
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
    return Set.copyOf(
        order.subList(0, (int) Math.round(TILES_AT_FIRST + stage * MORE_TILES_PER_STAGE)));
  }

  private static Duration stageDuration(int secondsUntilSharp) {
    return Duration.ofSeconds(secondsUntilSharp).dividedBy(SHARP);
  }
}

package de.friendsduel.round.musicquiz;

/**
 * The four stages of a song: how many seconds of the preview play and what a right answer is worth.
 */
final class Stage {

  static final int FIRST = 1;
  static final int LAST = 4;
  static final int WHOLE_PREVIEW_SECONDS = 30;
  private static final int[] SECONDS = {2, 5, 10, 20};
  private static final int[] POINTS = {40, 30, 20, 10};

  private Stage() {}

  static int seconds(int stage) {
    return SECONDS[stage - 1];
  }

  static int points(int stage) {
    return POINTS[stage - 1];
  }

  static int after(int stage) {
    return Math.min(stage + 1, LAST);
  }
}

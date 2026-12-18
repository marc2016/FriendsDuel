package de.friendsduel.round.picturezoom;

import java.time.Duration;

/**
 * The zoom in whole stages: stage 0 shows a tenth of the picture around its focus, stage 20 the
 * whole picture. Each stage shrinks the share by the same factor, which reads as an even zoom.
 */
public final class ZoomStages {

  public static final int WHOLE = 20;
  static final int FIRST_POINTS = 50;
  static final int POINTS_PER_STAGE = 2;
  private static final double FIRST_SHARE = 0.1;

  private ZoomStages() {}

  static Duration stageDuration(int secondsToFull) {
    return Duration.ofMillis(secondsToFull * 1000L / WHOLE);
  }

  static int stageAfter(Duration zoomed, int secondsToFull) {
    long stage = zoomed.toMillis() / stageDuration(secondsToFull).toMillis();
    return (int) Math.max(0, Math.min(WHOLE, stage));
  }

  static int pointsAt(int stage) {
    return FIRST_POINTS - POINTS_PER_STAGE * stage;
  }

  /** The share of width and height a stage shows. */
  public static double shareAt(int stage) {
    return Math.pow(FIRST_SHARE, (double) (WHOLE - stage) / WHOLE);
  }

  /** Where the part a stage shows starts, as a share, kept inside the picture. */
  public static double startAt(int stage, double focus) {
    double share = shareAt(stage);
    return Math.max(0, Math.min(1 - share, focus - share / 2));
  }

  /** Where stage {@code stage} sits in the part stage {@code stage + 1} shows. */
  static PictureZoomView.ZoomFrame frameInNext(int stage, double focusX, double focusY) {
    double next = shareAt(stage + 1);
    return new PictureZoomView.ZoomFrame(
        (startAt(stage, focusX) - startAt(stage + 1, focusX)) / next,
        (startAt(stage, focusY) - startAt(stage + 1, focusY)) / next,
        shareAt(stage) / next);
  }
}

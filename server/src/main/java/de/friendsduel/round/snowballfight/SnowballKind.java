package de.friendsduel.round.snowballfight;

/**
 * The sizes of the snowballs, all their values in one place. The larger one is, the more a hit does
 * and the likelier it falls apart on its way. The giant one from the balloon always holds.
 */
public enum SnowballKind {
  SIZE_1(1, 5),
  SIZE_2(2, 10),
  SIZE_3(3, 20),
  SIZE_4(4, 35),
  SIZE_5(5, 50),
  GIANT(5, 0);

  private static final int LEAST_FROZEN_MILLIS = 600;
  private static final int FROZEN_MILLIS_PER_SIZE = 500;

  private final int size;
  private final int fallsApartPercent;

  SnowballKind(int size, int fallsApartPercent) {
    this.size = size;
    this.fallsApartPercent = fallsApartPercent;
  }

  static SnowballKind ofSize(int size) {
    return values()[size - 1];
  }

  int points() {
    return size;
  }

  int damage() {
    return size;
  }

  int frozenMillis() {
    return LEAST_FROZEN_MILLIS + FROZEN_MILLIS_PER_SIZE * size;
  }

  int fallsApartPercent() {
    return fallsApartPercent;
  }

  /** In metres, larger than a real one so that it can be seen. */
  double radius() {
    return 0.1 + 0.05 * size;
  }

  boolean isBig() {
    return size >= 4;
  }
}

package de.friendsduel.storage;

import java.time.Duration;
import java.util.function.Supplier;
import org.jspecify.annotations.Nullable;

/**
 * Something from the database that nearly never changes but is needed for every view of every room,
 * such as the packs of a catalog. It is read again once it is older than the given time, so that a
 * change made in the database still shows up without a restart.
 */
final class KeptForAWhile<T> {

  /** How long the catalogs keep their packs. */
  static final String TIME = "${friendsduel.catalog.kept:10s}";

  private final Supplier<T> source;
  private final long keptNanos;
  private volatile @Nullable Kept<T> kept;

  private record Kept<T>(T value, long readAt) {}

  KeptForAWhile(Supplier<T> source, Duration kept) {
    this.source = source;
    this.keptNanos = kept.toNanos();
  }

  T value() {
    Kept<T> current = kept;
    long now = System.nanoTime();
    if (current != null && now - current.readAt() < keptNanos) {
      return current.value();
    }
    T read = source.get();
    kept = new Kept<>(read, now);
    return read;
  }
}

package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;

class BoundedCacheTest {

  private final AtomicInteger loads = new AtomicInteger();

  @Test
  void forgetsTheLeastRecentlyUsedEntryBeyondItsCapacity() {
    var cache = new BoundedCache<String, String>(2);
    cache.get("a", () -> loaded("a"));
    cache.get("b", () -> loaded("b"));
    cache.get("a", () -> loaded("a"));

    cache.get("c", () -> loaded("c"));
    cache.get("a", () -> loaded("a"));
    cache.get("b", () -> loaded("b"));

    assertThat(loads).hasValue(4);
  }

  @Test
  void aFailedLoadIsNotKeptAndTriedAgain() {
    var cache = new BoundedCache<String, String>(2);
    cache.get("a", Optional::empty);

    assertThat(cache.get("a", () -> loaded("a"))).contains("A");
  }

  @Test
  void loadsAKeyOnlyOnceWhileManyAskForItAtTheSameTime() throws Exception {
    var cache = new BoundedCache<String, String>(2);
    var started = new CountDownLatch(1);
    var release = new CountDownLatch(1);
    try (var threads = Executors.newVirtualThreadPerTaskExecutor()) {
      Future<Optional<String>> first =
          threads.submit(() ->
              cache.get(
                  "a",
                  () -> {
                    started.countDown();
                    awaitQuietly(release);
                    return loaded("a");
                  }));
      started.await();
      Future<Optional<String>> second = threads.submit(() -> cache.get("a", () -> loaded("a")));
      Thread.sleep(100);
      release.countDown();

      assertThat(first.get()).contains("A");
      assertThat(second.get()).contains("A");
    }
    assertThat(loads).hasValue(1);
  }

  private Optional<String> loaded(String key) {
    loads.incrementAndGet();
    return Optional.of(key.toUpperCase());
  }

  private static void awaitQuietly(CountDownLatch latch) {
    try {
      latch.await();
    } catch (InterruptedException interrupted) {
      Thread.currentThread().interrupt();
    }
  }
}

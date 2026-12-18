package de.friendsduel.round.picturezoom.commons;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

final class BoundedCache<K, V> {

  private final Map<K, V> entries;
  private final Map<K, CompletableFuture<Optional<V>>> loading = new ConcurrentHashMap<>();

  BoundedCache(int capacity) {
    this.entries =
        new LinkedHashMap<>(capacity, 0.75f, true) {
          @Override
          protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > capacity;
          }
        };
  }

  Optional<V> get(K key, Supplier<Optional<V>> load) {
    synchronized (entries) {
      V cached = entries.get(key);
      if (cached != null) {
        return Optional.of(cached);
      }
    }
    var mine = new CompletableFuture<Optional<V>>();
    CompletableFuture<Optional<V>> running = loading.putIfAbsent(key, mine);
    if (running != null) {
      return running.join();
    }
    try {
      Optional<V> loaded = load.get();
      loaded.ifPresent(value -> {
        synchronized (entries) {
          entries.put(key, value);
        }
      });
      mine.complete(loaded);
      return loaded;
    } catch (RuntimeException failure) {
      mine.completeExceptionally(failure);
      throw failure;
    } finally {
      loading.remove(key);
    }
  }
}

package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.connection.RoomTimer;
import de.friendsduel.round.posterround.tmdb.MovieSelection.Popular;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.SiteSettingsChanged;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;

@Component
public class MoviePool implements AutoCloseable {

  private static final Logger LOG = LoggerFactory.getLogger(MoviePool.class);
  private static final int PAGES = 3;
  private static final Duration RENEWAL = Duration.ofHours(24);
  private static final Duration RETRY = Duration.ofMinutes(5);

  private final TmdbClient tmdb;
  private final SiteSettings settings;
  private final Clock clock;
  private final RoomTimer timer;
  private final MoviePicker picker;
  private final Map<MovieSelection, List<Movie>> moviesBySelection = new ConcurrentHashMap<>();
  private final Set<MovieSelection> selectionsLoading = ConcurrentHashMap.newKeySet();
  private @Nullable Instant plannedLoad;
  private Optional<String> keyOfTheMovies;

  @Autowired
  public MoviePool(TmdbClient tmdb, SiteSettings settings, Clock clock) {
    this(tmdb, settings, clock, new OwnThread(clock));
  }

  MoviePool(TmdbClient tmdb, SiteSettings settings, Clock clock, RoomTimer timer) {
    this.tmdb = tmdb;
    this.settings = settings;
    this.keyOfTheMovies = settings.tmdbApiKey();
    this.clock = clock;
    this.picker = new MoviePicker(clock);
    this.timer = timer;
    planLoadAt(clock.instant());
  }

  @EventListener(SiteSettingsChanged.class)
  public synchronized void followTheTmdbKey() {
    Optional<String> key = settings.tmdbApiKey();
    if (key.equals(keyOfTheMovies)) {
      return;
    }
    keyOfTheMovies = key;
    moviesBySelection.clear();
    planLoadAt(clock.instant());
  }

  public synchronized List<Movie> pick(MovieSelection selection, int count, long seed) {
    List<Movie> candidates = moviesBySelection.getOrDefault(selection, List.of());
    if (candidates.isEmpty()) {
      loadSoon(selection);
    }
    return picker.pick(candidates, count, seed);
  }

  public synchronized List<Movie> distractorsFor(
      Movie movie, List<Movie> round, MovieSelection selection, int count, long seed) {
    return MoviePicker.distractorsFor(
        movie,
        round,
        moviesBySelection.getOrDefault(selection, List.of()),
        moviesBySelection.getOrDefault(new Popular(), List.of()),
        count,
        seed);
  }

  private void loadSoon(MovieSelection selection) {
    if (withoutKey()) {
      return;
    }
    if (moviesBySelection.values().stream().allMatch(List::isEmpty)) {
      planLoadAt(clock.instant());
    } else if (selectionsLoading.add(selection)) {
      timer.schedule(
          clock.instant(),
          () -> {
            try {
              loadedWithoutFailure(() -> load(selection));
            } finally {
              selectionsLoading.remove(selection);
            }
          });
    }
  }

  private synchronized void planLoadAt(Instant moment) {
    if (plannedLoad != null && !moment.isBefore(plannedLoad)) {
      return;
    }
    plannedLoad = moment;
    timer.schedule(moment, () -> loadIfStillPlannedFor(moment));
  }

  private void loadIfStillPlannedFor(Instant moment) {
    synchronized (this) {
      if (!moment.equals(plannedLoad)) {
        return;
      }
      plannedLoad = null;
    }
    if (withoutKey()) {
      return;
    }
    planLoadAt(
        clock.instant().plus(loadedWithoutFailure(this::loadEverySelection) ? RENEWAL : RETRY));
  }

  private boolean withoutKey() {
    return settings.tmdbApiKey().isEmpty();
  }

  private boolean loadedWithoutFailure(Runnable loading) {
    try {
      loading.run();
      return true;
    } catch (RestClientException failed) {
      LOG.warn("{}, no movies loaded for posters", TmdbFailures.describe(failed));
    } catch (RuntimeException unexpected) {
      LOG.error("Loading movies for posters failed unexpectedly", unexpected);
    }
    return false;
  }

  private void loadEverySelection() {
    MovieSelection.all().forEach(this::load);
  }

  private void load(MovieSelection selection) {
    Optional<String> key = currentKey();
    var moviesById = new LinkedHashMap<Integer, Movie>();
    for (int page = 1; page <= PAGES; page++) {
      tmdb.discover(selection, page).forEach(movie -> moviesById.putIfAbsent(movie.id(), movie));
    }
    keepIfKeyUnchanged(key, selection, List.copyOf(moviesById.values()));
  }

  private synchronized Optional<String> currentKey() {
    return keyOfTheMovies;
  }

  private synchronized void keepIfKeyUnchanged(
      Optional<String> key, MovieSelection selection, List<Movie> movies) {
    if (key.equals(keyOfTheMovies)) {
      moviesBySelection.put(selection, movies);
    }
  }

  @Override
  public void close() {
    if (timer instanceof OwnThread ownThread) {
      ownThread.close();
    }
  }

  private static final class OwnThread implements RoomTimer, AutoCloseable {

    private final Clock clock;
    private final ScheduledExecutorService executor =
        Executors.newSingleThreadScheduledExecutor(Thread.ofPlatform().daemon().factory());

    OwnThread(Clock clock) {
      this.clock = clock;
    }

    @Override
    public void schedule(Instant moment, Runnable action) {
      try {
        executor.schedule(
            () -> runLoggingFailure(action),
            Duration.between(clock.instant(), moment).toNanos(),
            TimeUnit.NANOSECONDS);
      } catch (RejectedExecutionException closed) {
        // A closed pool loads nothing any more; the server is shutting down.
      }
    }

    private static void runLoggingFailure(Runnable action) {
      try {
        action.run();
      } catch (RuntimeException failure) {
        LOG.error("Loading movies for posters failed", failure);
      }
    }

    @Override
    public void close() {
      executor.shutdownNow();
    }
  }
}

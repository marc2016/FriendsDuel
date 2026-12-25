package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.TitleMatcher;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

/** Picks movies for a round, those not shown lately first, and wrong titles that fit to them. */
public final class MoviePicker {

  private static final Duration SHOWN_LATELY = Duration.ofHours(24);

  private final Clock clock;
  private final Map<Integer, Instant> shownAt = new HashMap<>();

  public MoviePicker(Clock clock) {
    this.clock = clock;
  }

  public synchronized List<Movie> pick(List<Movie> candidates, int count, long seed) {
    List<Movie> inOrder = notShownLatelyFirst(candidates, new Random(seed));
    List<Movie> picked = List.copyOf(inOrder.subList(0, Math.min(count, inOrder.size())));
    picked.forEach(movie -> shownAt.put(movie.id(), clock.instant()));
    return picked;
  }

  public static List<Movie> distractorsFor(
      Movie movie,
      List<Movie> round,
      List<Movie> preferred,
      List<Movie> others,
      int count,
      long seed) {
    var random = new Random(seed);
    var candidates = shuffled(preferred, random);
    candidates.addAll(shuffled(others, random));
    candidates.removeAll(round);
    var offered = new ArrayList<>(List.of(movie));
    for (Movie candidate : candidates) {
      if (offered.size() > count) {
        break;
      }
      if (offered.stream().noneMatch(other -> mightBeTakenFor(candidate, other))) {
        offered.add(candidate);
      }
    }
    return List.copyOf(offered.subList(1, offered.size()));
  }

  private static List<Movie> shuffled(List<Movie> movies, Random random) {
    var shuffled = new ArrayList<>(movies);
    Collections.shuffle(shuffled, random);
    return shuffled;
  }

  private static boolean mightBeTakenFor(Movie candidate, Movie other) {
    return TitleMatcher.mightBeTakenFor(candidate.title(), other.title(), other.originalTitle());
  }

  private List<Movie> notShownLatelyFirst(List<Movie> candidates, Random random) {
    Instant lately = clock.instant().minus(SHOWN_LATELY);
    var notShownLately = new ArrayList<Movie>();
    var shownLately = new ArrayList<Movie>();
    for (Movie movie : candidates) {
      (shownAt.getOrDefault(movie.id(), Instant.MIN).isAfter(lately) ? shownLately : notShownLately)
          .add(movie);
    }
    Collections.shuffle(notShownLately, random);
    Collections.shuffle(shownLately, random);
    notShownLately.addAll(shownLately);
    return notShownLately;
  }
}

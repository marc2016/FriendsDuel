package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.ArtificialTime;
import de.friendsduel.round.posterround.FakeTmdb;
import java.time.Duration;

public final class MoviePools {

  private MoviePools() {}

  public static MoviePool loadedFrom(FakeTmdb tmdb, ArtificialTime time) {
    var pool =
        new MoviePool(new TmdbClient("test-key", tmdb.apiUrl(), tmdb.imageUrl()), time, time);
    time.advanceBy(Duration.ZERO);
    return pool;
  }
}

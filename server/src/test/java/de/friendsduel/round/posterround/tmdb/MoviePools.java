package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.ArtificialTime;
import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.time.Duration;

public final class MoviePools {

  private MoviePools() {}

  public static MoviePool loadedFrom(FakeTmdb tmdb, ArtificialTime time) {
    return loadedFrom(tmdb, TestSiteSettings.withTmdbApiKey("test-key"), time);
  }

  public static MoviePool loadedFrom(FakeTmdb tmdb, SiteSettings settings, ArtificialTime time) {
    var pool =
        new MoviePool(
            new TmdbClient(settings, tmdb.apiUrl(), tmdb.imageUrl()), settings, time, time);
    time.advanceBy(Duration.ZERO);
    return pool;
  }
}

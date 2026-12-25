package de.friendsduel.round.posterround;

/** An entry with posters from TMDB: pixelated, with help, of popular movies. */
public final class TmdbSettings {

  public static final String JSON =
      """
      {"posterCount":5,"reveal":"PIXELS","secondsUntilSharp":30,"help":true,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"POPULAR","decade":null,"genre":null,
       "source":"TMDB"}
      """;

  static final PosterRoundSettings POPULAR =
      new PosterRoundSettings(
          5,
          PosterReveal.PIXELS,
          30,
          true,
          20,
          4,
          PosterMovies.POPULAR,
          null,
          null,
          PosterSource.TMDB);

  private TmdbSettings() {}
}

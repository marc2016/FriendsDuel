package de.friendsduel.round.posterround;

public enum PosterGenre {
  ACTION(28),
  ADVENTURE(12),
  ANIMATION(16),
  COMEDY(35),
  CRIME(80),
  DRAMA(18),
  FAMILY(10751),
  FANTASY(14),
  HISTORY(36),
  HORROR(27),
  ROMANCE(10749),
  MYSTERY(9648),
  SCIENCE_FICTION(878),
  THRILLER(53),
  WESTERN(37),
  WAR(10752),
  MUSIC(10402);

  private final int tmdbId;

  PosterGenre(int tmdbId) {
    this.tmdbId = tmdbId;
  }

  public int tmdbId() {
    return tmdbId;
  }
}

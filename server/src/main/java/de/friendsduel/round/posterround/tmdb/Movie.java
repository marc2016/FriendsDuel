package de.friendsduel.round.posterround.tmdb;

import java.util.List;

/** A movie with its poster; one of our own is also accepted under further names. */
public record Movie(
    int id, String title, String originalTitle, String posterPath, List<String> alsoAccepted) {

  public Movie(int id, String title, String originalTitle, String posterPath) {
    this(id, title, originalTitle, posterPath, List.of());
  }
}

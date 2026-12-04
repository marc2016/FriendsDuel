package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.PosterGenre;
import java.util.ArrayList;
import java.util.List;

public sealed interface MovieSelection {

  static List<MovieSelection> all() {
    var all = new ArrayList<MovieSelection>();
    all.add(new Popular());
    for (int firstYear = 1960; firstYear <= 2020; firstYear += 10) {
      all.add(new Decade(firstYear));
    }
    for (PosterGenre genre : PosterGenre.values()) {
      all.add(new Genre(genre));
    }
    return List.copyOf(all);
  }

  record Popular() implements MovieSelection {}

  record Decade(int firstYear) implements MovieSelection {}

  record Genre(PosterGenre genre) implements MovieSelection {}
}

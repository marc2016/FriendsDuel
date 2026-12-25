package de.friendsduel.round.posterround;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record PosterRoundSettings(
    int posterCount,
    PosterReveal reveal,
    int secondsUntilSharp,
    boolean help,
    int helpAfterSeconds,
    int helpOptions,
    PosterMovies movies,
    @Nullable Integer decade,
    @Nullable PosterGenre genre,
    PosterSource source) {

  public PosterRoundSettings {
    if (posterCount < 1 || posterCount > 10) {
      throw new RejectionException("Eine Runde hat 1 bis 10 Plakate.");
    }
    if (reveal == null) {
      throw new RejectionException("Bitte wähle, wie sich das Plakat aufdeckt.");
    }
    if (secondsUntilSharp < 10 || secondsUntilSharp > 90) {
      throw new RejectionException("Bis das Plakat scharf ist, vergehen 10 bis 90 Sekunden.");
    }
    if (helpAfterSeconds < 0) {
      throw new RejectionException("Die Hilfe kann frühestens ab Sekunde 0 kommen.");
    }
    if (helpAfterSeconds > secondsUntilSharp) {
      throw new RejectionException("Die Hilfe kann nicht nach dem Scharfwerden kommen.");
    }
    if (helpOptions < 2 || helpOptions > 6) {
      throw new RejectionException("Die Hilfe zeigt 2 bis 6 Titel.");
    }
    if (movies == null) {
      throw new RejectionException("Bitte wähle, aus welchen Filmen die Plakate kommen.");
    }
    if (movies == PosterMovies.DECADE && decade == null) {
      throw new RejectionException("Bitte wähle ein Jahrzehnt.");
    }
    if (decade != null && (decade < 1960 || decade > 2020 || decade % 10 != 0)) {
      throw new RejectionException(
          "Es gibt nur die Jahrzehnte von den 1960ern bis zu den 2020ern.");
    }
    if (movies == PosterMovies.GENRE && genre == null) {
      throw new RejectionException("Bitte wähle ein Genre.");
    }
    if (source == null) {
      // An entry saved before there were posters of our own.
      source = PosterSource.TMDB;
    }
    if (source == PosterSource.OWN && movies == PosterMovies.GENRE && genre == PosterGenre.WAR) {
      throw new RejectionException("Zu diesem Genre gibt es keine eigenen Plakate.");
    }
  }
}

package de.friendsduel.music;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public final class SongRules {

  public static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int FIRST_YEAR = 1900;

  private SongRules() {}

  public static List<String> violationsOf(Song song, int currentYear) {
    List<String> violations = new ArrayList<>();
    if (song.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (song.title().isBlank()) {
      violations.add("Der Titel fehlt.");
    }
    if (song.artist().isBlank()) {
      violations.add("Der Interpret fehlt.");
    }
    if (song.year() < FIRST_YEAR || song.year() > currentYear) {
      violations.add(
          "Das Jahr %d liegt nicht zwischen %d und %d."
              .formatted(song.year(), FIRST_YEAR, currentYear));
    }
    if (!DIFFICULTIES.contains(song.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(song.difficulty()));
    }
    Long trackId = song.deezerTrackId();
    if (trackId != null && trackId <= 0) {
      violations.add("Die Kennung bei Deezer ist keine positive Zahl.");
    }
    if (trackId == null && song.deezerSearch().isBlank()) {
      violations.add("Es fehlen die Kennung bei Deezer und die Suchanfrage.");
    }
    if (song.acceptedTitles().stream().anyMatch(String::isBlank)) {
      violations.add("Ein weiterer Titel ist leer.");
    }
    if (song.acceptedArtists().stream().anyMatch(String::isBlank)) {
      violations.add("Ein weiterer Interpret ist leer.");
    }
    if (song.confusions().stream().anyMatch(String::isBlank)) {
      violations.add("Eine Verwechslung ist leer.");
    }
    return violations;
  }
}

package de.friendsduel.round.musicquiz;

import de.friendsduel.music.Song;
import java.util.List;

final class Songs {

  static final Song LUFTBALLONS =
      new Song(
          "mus-de-0001",
          "deutsch",
          "99 Luftballons",
          "Nena",
          1983,
          "leicht",
          List.of("Neunundneunzig Luftballons", "99 Red Balloons"),
          List.of(),
          List.of("Nur geträumt"),
          1001L,
          "artist:\"Nena\" track:\"99 Luftballons\"");
  static final Song JUMP =
      new Song(
          "mus-80-0040",
          "achtziger",
          "Jump",
          "Van Halen",
          1983,
          "leicht",
          List.of(),
          List.of(),
          List.of("Jump Around"),
          1002L,
          "");
  static final Song DA_DA_DA =
      new Song(
          "mus-de-0005",
          "deutsch",
          "Da Da Da ich lieb dich nicht du liebst mich nicht aha aha aha",
          "Trio",
          1982,
          "leicht",
          List.of("Da Da Da"),
          List.of(),
          List.of(),
          1003L,
          "");

  private Songs() {}

  static Song song(String id, String title, String artist) {
    return new Song(
        id,
        "achtziger",
        title,
        artist,
        1985,
        "mittel",
        List.of(),
        List.of(),
        List.of(),
        2000L + id.hashCode() % 1000,
        "");
  }
}

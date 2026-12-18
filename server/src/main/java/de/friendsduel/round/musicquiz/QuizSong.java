package de.friendsduel.round.musicquiz;

import java.util.List;

/** A song of a running round, with everything the server keeps hidden until it is revealed. */
record QuizSong(
    String id,
    long trackId,
    String title,
    String artist,
    int year,
    List<String> acceptedTitles,
    List<String> acceptedArtists,
    List<String> confusions) {

  QuizSong {
    acceptedTitles = List.copyOf(acceptedTitles);
    acceptedArtists = List.copyOf(acceptedArtists);
    confusions = List.copyOf(confusions);
  }
}

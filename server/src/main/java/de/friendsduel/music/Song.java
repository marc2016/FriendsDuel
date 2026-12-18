package de.friendsduel.music;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A song of the catalog. {@code deezerTrackId} names the recording at Deezer; while it is still
 * unknown, {@code deezerSearch} is the query that finds it.
 */
public record Song(
    String id,
    String pack,
    String title,
    String artist,
    int year,
    String difficulty,
    List<String> acceptedTitles,
    List<String> acceptedArtists,
    List<String> confusions,
    @Nullable Long deezerTrackId,
    String deezerSearch) {

  public Song {
    acceptedTitles = List.copyOf(acceptedTitles);
    acceptedArtists = List.copyOf(acceptedArtists);
    confusions = List.copyOf(confusions);
  }

  public Song withDeezerTrackId(long trackId) {
    return new Song(
        id,
        pack,
        title,
        artist,
        year,
        difficulty,
        acceptedTitles,
        acceptedArtists,
        confusions,
        trackId,
        deezerSearch);
  }
}

package de.friendsduel.round.musicquiz.deezer;

/**
 * What a sealed address hands out: the first {@code seconds} of a track's preview (30 for the whole
 * preview), or with {@code seconds} 0 its cover. {@code salt} differs for every round and snippet,
 * so that an address says nothing about the song and changes whenever a snippet plays again.
 */
public record MusicMedia(long trackId, int seconds, long salt) {

  public static final int COVER = 0;

  public boolean isCover() {
    return seconds == COVER;
  }
}

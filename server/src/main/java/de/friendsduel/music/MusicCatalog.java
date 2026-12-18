package de.friendsduel.music;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface MusicCatalog {

  /** The packs with at least one selectable song, in their fixed order. */
  List<MusicPack> packs();

  /** All packs, also those without a selectable song, in their fixed order. */
  List<MusicPack> allPacks();

  List<Song> pick(
      Optional<String> pack, Optional<String> difficulty, int count, Set<String> excluded);

  void markPlayed(String songId);

  void markPreviewMissing(String songId);

  /** Keeps the Deezer track a search found for a song, so that it is not searched again. */
  void rememberDeezerTrack(String songId, long trackId);
}

package de.friendsduel.round.musicquiz;

import de.friendsduel.music.MusicCatalog;
import de.friendsduel.music.MusicPack;
import de.friendsduel.music.Song;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/** A catalog that hands out its songs in their order, and notes what the round tells it. */
final class InMemoryMusicCatalog implements MusicCatalog {

  final List<Song> songs = new ArrayList<>();
  final List<String> played = new ArrayList<>();
  final List<String> missing = new ArrayList<>();
  final Map<String, Long> remembered = new ConcurrentHashMap<>();

  InMemoryMusicCatalog(List<Song> songs) {
    this.songs.addAll(songs);
  }

  @Override
  public List<MusicPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableSongs() > 0).toList();
  }

  @Override
  public List<MusicPack> allPacks() {
    return List.of(
        new MusicPack("achtziger", "Hits der 80er", count("achtziger")),
        new MusicPack("deutsch", "Deutsche Hits", count("deutsch")));
  }

  private int count(String pack) {
    return (int) songs.stream().filter(song -> song.pack().equals(pack)).count();
  }

  @Override
  public List<Song> pick(
      Optional<String> pack, Optional<String> difficulty, int count, Set<String> excluded) {
    return songs.stream()
        .filter(song -> !excluded.contains(song.id()))
        .filter(song -> pack.map(song.pack()::equals).orElse(true))
        .limit(count)
        .toList();
  }

  @Override
  public synchronized void markPlayed(String songId) {
    played.add(songId);
  }

  @Override
  public synchronized void markPreviewMissing(String songId) {
    missing.add(songId);
  }

  @Override
  public void rememberDeezerTrack(String songId, long trackId) {
    remembered.put(songId, trackId);
  }
}

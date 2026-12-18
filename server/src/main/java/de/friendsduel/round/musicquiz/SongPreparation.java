package de.friendsduel.round.musicquiz;

import de.friendsduel.music.MusicCatalog;
import de.friendsduel.music.Song;
import de.friendsduel.round.musicquiz.deezer.MusicSnippets;
import de.friendsduel.round.musicquiz.deezer.PreviewCheck;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.springframework.stereotype.Component;

/**
 * Picks the songs of a round from the catalog and keeps only those Deezer has a preview for. A song
 * without one is noted in the catalog and replaced once; a song whose recording a search found
 * keeps its Deezer id in the catalog.
 */
@Component
class SongPreparation {

  private static final Duration ASKING_DEEZER = Duration.ofSeconds(8);

  private final MusicCatalog catalog;
  private final MusicSnippets snippets;

  SongPreparation(MusicCatalog catalog, MusicSnippets snippets) {
    this.catalog = catalog;
    this.snippets = snippets;
  }

  /** The songs to play, each with its Deezer id; empty if none has a preview. */
  List<Song> songsFor(MusicQuizSettings settings) {
    Optional<String> pack = Optional.ofNullable(settings.pack());
    Optional<String> difficulty = Optional.ofNullable(settings.difficulty());
    List<Song> picked = catalog.pick(pack, difficulty, settings.songs(), Set.of());
    Set<String> tried = new HashSet<>();
    picked.forEach(song -> tried.add(song.id()));
    Checked first = checked(picked);
    List<Song> playable = new ArrayList<>(first.available());
    if (first.missing() > 0) {
      List<Song> replacements = catalog.pick(pack, difficulty, first.missing(), tried);
      playable.addAll(checked(replacements).available());
    }
    return List.copyOf(playable);
  }

  private record Checked(List<Song> available, int missing) {}

  private Checked checked(List<Song> songs) {
    if (songs.isEmpty()) {
      return new Checked(List.of(), 0);
    }
    List<Song> available = new ArrayList<>();
    int missing = 0;
    try (ExecutorService asking = Executors.newVirtualThreadPerTaskExecutor()) {
      List<Future<PreviewCheck>> checks =
          songs.stream().map(song -> asking.submit(() -> snippets.check(song))).toList();
      long deadline = System.nanoTime() + ASKING_DEEZER.toNanos();
      for (int index = 0; index < songs.size(); index++) {
        Song song = songs.get(index);
        switch (resultOf(checks.get(index), deadline)) {
          case PreviewCheck.Available found -> {
            if (song.deezerTrackId() == null) {
              catalog.rememberDeezerTrack(song.id(), found.trackId());
            }
            available.add(song.withDeezerTrackId(found.trackId()));
          }
          case PreviewCheck.Missing gone -> {
            catalog.markPreviewMissing(song.id());
            missing++;
          }
          case PreviewCheck.Unreachable unreachable -> {}
        }
      }
      asking.shutdownNow();
    }
    return new Checked(available, missing);
  }

  private static PreviewCheck resultOf(Future<PreviewCheck> check, long deadline) {
    try {
      return check.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);
    } catch (TimeoutException | ExecutionException late) {
      check.cancel(true);
      return new PreviewCheck.Unreachable();
    } catch (InterruptedException interrupted) {
      Thread.currentThread().interrupt();
      return new PreviewCheck.Unreachable();
    }
  }
}

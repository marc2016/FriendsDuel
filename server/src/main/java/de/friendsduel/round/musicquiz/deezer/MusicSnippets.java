package de.friendsduel.round.musicquiz.deezer;

import de.friendsduel.music.Song;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Previews and covers from Deezer, kept only in memory and only for as long as rounds need them.
 * Nothing lands on disk or in a backup.
 */
@Component
public class MusicSnippets {

  private static final Logger LOG = LoggerFactory.getLogger(MusicSnippets.class);
  private static final int PREVIEWS = 64;
  private static final int COVERS = 64;
  // Deezer signs preview addresses with an expiry time, so a track is asked for again after this.
  private static final Duration TRACK_KEPT = Duration.ofMinutes(10);

  private record KnownTrack(DeezerTrack track, Instant askedAt) {}

  private final DeezerClient deezer;
  private final Clock clock;
  private final Executor background;
  private final Map<Long, KnownTrack> tracks = new ConcurrentHashMap<>();
  private final BoundedCache<Long, byte[]> previews = new BoundedCache<>(PREVIEWS);
  private final BoundedCache<Long, byte[]> covers = new BoundedCache<>(COVERS);

  @Autowired
  public MusicSnippets(DeezerClient deezer, Clock clock) {
    this(deezer, clock, task -> Thread.ofVirtual().start(task));
  }

  public MusicSnippets(DeezerClient deezer, Clock clock, Executor background) {
    this.deezer = deezer;
    this.clock = clock;
    this.background = background;
  }

  /** Finds the song's recording, by its Deezer id or else by a search, and checks its preview. */
  public PreviewCheck check(Song song) {
    try {
      Long trackId = song.deezerTrackId();
      Optional<DeezerTrack> found = trackId != null ? fresh(trackId) : searched(song);
      return found
          .<PreviewCheck>map(track -> new PreviewCheck.Available(track.id()))
          .orElseGet(PreviewCheck.Missing::new);
    } catch (DeezerUnreachable unreachable) {
      LOG.warn("Deezer could not be asked for song {}: {}", song.id(), unreachable.getMessage());
      return new PreviewCheck.Unreachable();
    }
  }

  public void preload(List<Long> trackIds) {
    trackIds.forEach(trackId ->
        background.execute(() -> {
          previewOf(trackId);
          coverOf(trackId);
        }));
  }

  /** The first seconds of the preview, cut at a frame and without tags; 30 for all of it. */
  public Optional<byte[]> snippet(long trackId, int seconds) {
    return previewOf(trackId).map(preview -> Mp3Cut.firstSeconds(preview, seconds));
  }

  public Optional<byte[]> cover(long trackId) {
    return coverOf(trackId);
  }

  private Optional<DeezerTrack> searched(Song song) {
    var hits = new ArrayList<DeezerClient.SearchHit>();
    for (String query : TrackSearch.queriesFor(song)) {
      hits.addAll(deezer.search(query));
    }
    Optional<DeezerTrack> meant = TrackSearch.meantAmong(hits, song);
    if (meant.isPresent()) {
      DeezerTrack track = meant.get();
      tracks.put(track.id(), new KnownTrack(track, clock.instant()));
      return meant;
    }
    LOG.info("Deezer found no preview for song {}", song.id());
    return Optional.empty();
  }

  private Optional<DeezerTrack> fresh(long trackId) {
    KnownTrack known = tracks.get(trackId);
    if (known != null && known.askedAt().plus(TRACK_KEPT).isAfter(clock.instant())) {
      return Optional.of(known.track());
    }
    Optional<DeezerTrack> track = deezer.track(trackId);
    track.ifPresentOrElse(
        found -> tracks.put(trackId, new KnownTrack(found, clock.instant())),
        () -> tracks.remove(trackId));
    return track;
  }

  private Optional<byte[]> previewOf(long trackId) {
    return previews.get(trackId, () -> loaded(trackId, false));
  }

  private Optional<byte[]> coverOf(long trackId) {
    return covers.get(trackId, () -> loaded(trackId, true));
  }

  private Optional<byte[]> loaded(long trackId, boolean cover) {
    try {
      Optional<DeezerTrack> track = fresh(trackId);
      if (track.isEmpty()) {
        return Optional.empty();
      }
      String url = cover ? track.get().coverUrl() : track.get().previewUrl();
      if (url == null) {
        return Optional.empty();
      }
      try {
        return Optional.of(deezer.download(url));
      } catch (DeezerUnreachable expired) {
        // A preview address may have expired since; ask for the track once more.
        tracks.remove(trackId);
        Optional<DeezerTrack> again = fresh(trackId);
        String newUrl =
            again.map(found -> cover ? found.coverUrl() : found.previewUrl()).orElse(null);
        return newUrl == null ? Optional.empty() : Optional.of(deezer.download(newUrl));
      }
    } catch (DeezerUnreachable unreachable) {
      LOG.warn(
          "{} of track {} could not be loaded: {}",
          cover ? "Cover" : "Preview",
          trackId,
          unreachable.getMessage());
      return Optional.empty();
    }
  }
}

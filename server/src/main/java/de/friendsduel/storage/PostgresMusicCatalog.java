package de.friendsduel.storage;

import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import de.friendsduel.content.ContentRules;
import de.friendsduel.music.MusicCatalog;
import de.friendsduel.music.MusicPack;
import de.friendsduel.music.Song;
import de.friendsduel.music.SongRules;
import de.friendsduel.music.SongSelection;
import de.friendsduel.music.SongSelection.Candidate;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresMusicCatalog implements MusicCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresMusicCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";
  private static final Duration PREVIEW_MISSING_PAUSE = Duration.ofDays(30);
  private static final Duration PACKS_KEPT = Duration.ofSeconds(30);

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  // Every room view asks for the packs, so their counts are kept for a short while instead of
  // reading all songs again; every change of the usage forgets them.
  private volatile @Nullable CachedPacks cachedPacks;

  @Autowired
  PostgresMusicCatalog(JdbcClient jdbc, JsonMapper json, Clock clock) {
    this(jdbc, json, clock, new Random());
  }

  PostgresMusicCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.random = random;
  }

  @Override
  public String game() {
    return "musicQuiz";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    JsonNode trackId = json.readTree(content).path("deezerTrackId");
    int currentYear = clock.instant().atOffset(ZoneOffset.UTC).getYear();
    return readable(id, pack, trackId.isNumber() ? trackId.longValue() : null, content)
        .map(song -> SongRules.violationsOf(song, currentYear))
        .orElse(UNREADABLE);
  }

  @Override
  public List<MusicPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableSongs() > 0).toList();
  }

  @Override
  public List<MusicPack> allPacks() {
    CachedPacks cached = cachedPacks;
    long now = System.nanoTime();
    if (cached != null && now - cached.readAt() < PACKS_KEPT.toNanos()) {
      return cached.packs();
    }
    List<MusicPack> packs = readPacks();
    cachedPacks = new CachedPacks(now, packs);
    return packs;
  }

  private List<MusicPack> readPacks() {
    Map<String, Long> selectableByPack =
        selectable().stream()
            .collect(
                Collectors.groupingBy(candidate -> candidate.song().pack(), Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM music_packs ORDER BY position")
        .query((row, number) ->
            new MusicPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<Song> pick(
      Optional<String> pack, Optional<String> difficulty, int count, Set<String> excluded) {
    return SongSelection.pick(selectable(), pack, difficulty, count, excluded, random);
  }

  @Override
  public void markPlayed(String songId) {
    upsertUsage(
        songId,
        """
        INSERT INTO music_usage (song_id, last_played_at, times_played)
        VALUES (?, ?, 1)
        ON CONFLICT (song_id) DO UPDATE SET
          last_played_at = excluded.last_played_at,
          times_played = music_usage.times_played + 1
        """);
  }

  @Override
  public void markPreviewMissing(String songId) {
    upsertUsage(
        songId,
        """
        INSERT INTO music_usage (song_id, preview_missing_at)
        VALUES (?, ?)
        ON CONFLICT (song_id) DO UPDATE SET preview_missing_at = excluded.preview_missing_at
        """);
  }

  @Override
  public void rememberDeezerTrack(String songId, long trackId) {
    jdbc.sql("UPDATE music_songs SET deezer_track_id = ? WHERE id = ? AND deezer_track_id IS NULL")
        .params(trackId, songId)
        .update();
  }

  private void upsertUsage(String songId, String sql) {
    cachedPacks = null;
    try {
      jdbc.sql(sql).params(songId, clock.instant().atOffset(ZoneOffset.UTC)).update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Song {} is not in the catalog, nothing to mark", songId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate> selectable() {
    Instant now = clock.instant();
    int currentYear = now.atOffset(ZoneOffset.UTC).getYear();
    return jdbc
        .sql(
            """
            SELECT id, pack, deezer_track_id, content::text AS content,
              last_played_at, preview_missing_at
            FROM music_songs LEFT JOIN music_usage ON song_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> missingAt =
              instantOf(row.getObject("preview_missing_at", OffsetDateTime.class));
          if (missingAt.filter(at -> at.plus(PREVIEW_MISSING_PAUSE).isAfter(now)).isPresent()) {
            return Optional.<Candidate>empty();
          }
          Long trackId = row.getObject("deezer_track_id", Long.class);
          Optional<Instant> lastPlayedAt =
              instantOf(row.getObject("last_played_at", OffsetDateTime.class));
          return readable(
                  row.getString("id"), row.getString("pack"), trackId, row.getString("content"))
              .map(song -> new Candidate(song, lastPlayedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.song(), currentYear))
        .toList();
  }

  private static Optional<Instant> instantOf(@Nullable OffsetDateTime at) {
    return Optional.ofNullable(at).map(OffsetDateTime::toInstant);
  }

  private Optional<Song> readable(String id, String pack, @Nullable Long trackId, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new Song(
              id,
              pack,
              read.title(),
              read.artist(),
              read.year(),
              read.difficulty(),
              read.acceptedTitles(),
              read.acceptedArtists(),
              read.confusions(),
              trackId,
              read.search()));
    } catch (DatabindException unreadable) {
      LOG.warn("Song {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(Song song, int currentYear) {
    List<String> violations = SongRules.violationsOf(song, currentYear);
    if (!violations.isEmpty()) {
      LOG.warn("Song {} is left out because it breaks the rules: {}", song.id(), violations);
    }
    return violations.isEmpty();
  }

  private record CachedPacks(long readAt, List<MusicPack> packs) {}

  private record Content(
      String title,
      String artist,
      int year,
      String difficulty,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> acceptedTitles,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> acceptedArtists,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> confusions,
      @JsonSetter(nulls = Nulls.AS_EMPTY) String search) {}
}

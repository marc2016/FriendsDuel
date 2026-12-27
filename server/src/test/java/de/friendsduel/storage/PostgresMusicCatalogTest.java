package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.music.MusicPack;
import de.friendsduel.music.Song;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(OutputCaptureExtension.class)
class PostgresMusicCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final int START_SONGS = 1013;

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();

  private PostgresMusicCatalog catalog() {
    return new PostgresMusicCatalog(jdbc, JSON, time, new Random(1));
  }

  @Test
  void onTheFirstStartTheCatalogHoldsAllReviewedSongsOfTheEightPacksEnabled() {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM music_songs WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("achtziger", 170),
            entry("neunziger", 137),
            entry("zweitausender", 142),
            entry("deutsch", 162),
            entry("schlager-party", 118),
            entry("film-serie", 119),
            entry("klassiker", 117),
            entry("zwanziger", 48));
    assertThat(
            jdbc.sql(
                    """
                    SELECT name, content->>'title', content->>'artist', content->>'year',
                      content->'acceptedTitles'->>0
                    FROM music_songs JOIN music_packs ON music_packs.id = pack
                    WHERE music_songs.id = 'mus-de-0001'
                    """)
                .query((row, number) ->
                    List.of(
                        row.getString(1),
                        row.getString(2),
                        row.getString(3),
                        row.getString(4),
                        row.getString(5)))
                .single())
        .containsExactly(
            "Deutsche Hits", "99 Luftballons", "Nena", "1983", "Neunundneunzig Luftballons");
  }

  @Test
  void allStartSongsAreValidAndThePacksAreNamedInTheirOrder(CapturedOutput log) {
    assertThat(catalog().packs())
        .containsExactly(
            new MusicPack("achtziger", "Hits der 80er", 170),
            new MusicPack("neunziger", "Hits der 90er", 137),
            new MusicPack("zweitausender", "Hits der 2000er & 2010er", 142),
            new MusicPack("deutsch", "Deutsche Hits", 162),
            new MusicPack("schlager-party", "Schlager & Party", 118),
            new MusicPack("film-serie", "Film- & Serienmusik", 119),
            new MusicPack("klassiker", "Klassiker der 50er bis 70er", 117),
            new MusicPack("zwanziger", "Hits der 2020er", 48));
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void aPackWithoutSelectableSongsIsLeftOutOfThePacksButNamedInAllPacks() {
    jdbc.sql("UPDATE music_songs SET enabled = false WHERE pack = 'schlager-party'").update();

    var catalog = catalog();

    assertThat(catalog.packs()).extracting(MusicPack::id).doesNotContain("schlager-party");
    assertThat(catalog.allPacks()).contains(new MusicPack("schlager-party", "Schlager & Party", 0));
  }

  @Test
  void aSongSwitchedOffStaysSwitchedOffAfterARestartAndIsNeverPicked() {
    jdbc.sql("UPDATE music_songs SET enabled = false WHERE id = 'mus-90-0001'").update();
    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(
            restarted
                .sql("SELECT enabled FROM music_songs WHERE id = 'mus-90-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
    assertThat(catalog().pick(Optional.of("neunziger"), Optional.empty(), 200, Set.of()))
        .filteredOn(song -> song.pack().equals("neunziger"))
        .hasSize(136)
        .extracting(Song::id)
        .doesNotContain("mus-90-0001");
  }

  @Test
  void aSongWithoutTrackIdAndSearchIsInvalidAndLeftOut(CapturedOutput log) {
    jdbc.sql(
            """
            UPDATE music_songs SET content = content - 'search', deezer_track_id = NULL
            WHERE id = 'mus-90-0001'
            """)
        .update();

    assertThat(catalog().pick(Optional.of("neunziger"), Optional.empty(), 200, Set.of()))
        .extracting(Song::id)
        .doesNotContain("mus-90-0001");
    assertThat(log).contains("mus-90-0001 is left out because it breaks the rules");
    assertThat(jdbc.sql("SELECT count(*) FROM music_songs").query(Integer.class).single())
        .isEqualTo(START_SONGS);
  }

  @Test
  void songsComeFromThePackAndDifficultyAndFillUpFromThePackFirst() {
    var catalog = catalog();
    List<Song> hard =
        catalog.pick(Optional.of("achtziger"), Optional.of("schwer"), START_SONGS, Set.of());

    long hardOnes =
        hard.stream()
            .filter(song -> song.pack().equals("achtziger") && song.difficulty().equals("schwer"))
            .count();
    assertThat(hardOnes).isPositive();
    assertThat(hard.subList(0, (int) hardOnes))
        .allSatisfy(song -> {
          assertThat(song.pack()).isEqualTo("achtziger");
          assertThat(song.difficulty()).isEqualTo("schwer");
        });
    assertThat(hard.subList((int) hardOnes, 170))
        .allSatisfy(song -> assertThat(song.pack()).isEqualTo("achtziger"));
    assertThat(hard.get(170).difficulty()).isEqualTo("schwer");
    assertThat(hard).hasSize(START_SONGS).doesNotHaveDuplicates();
  }

  @Test
  void aPlayedSongMovesToTheEndAndTheMarkSurvivesARestart() {
    var catalog = catalog();
    catalog.markPlayed("mus-sp-0001");
    time.advanceBy(Duration.ofMinutes(1));
    catalog.markPlayed("mus-sp-0001");

    List<Song> all = catalog().pick(Optional.of("schlager-party"), Optional.empty(), 118, Set.of());

    assertThat(all.getLast().id()).isEqualTo("mus-sp-0001");
    assertThat(
            jdbc.sql("SELECT times_played FROM music_usage WHERE song_id = 'mus-sp-0001'")
                .query(Integer.class)
                .single())
        .isEqualTo(2);
    catalog.markPlayed("mus-xx-9999");
  }

  @Test
  void aSongWhosePreviewWasMissingPausesThirtyDaysButStaysEnabled() {
    var catalog = catalog();
    catalog.markPreviewMissing("mus-sp-0002");

    assertThat(catalog().pick(Optional.of("schlager-party"), Optional.empty(), 118, Set.of()))
        .extracting(Song::id)
        .doesNotContain("mus-sp-0002");

    time.advanceBy(Duration.ofDays(31));

    assertThat(catalog().pick(Optional.of("schlager-party"), Optional.empty(), 118, Set.of()))
        .extracting(Song::id)
        .contains("mus-sp-0002");
    assertThat(
            jdbc.sql("SELECT enabled FROM music_songs WHERE id = 'mus-sp-0002'")
                .query(Boolean.class)
                .single())
        .isTrue();
  }

  @Test
  void aTrackFoundBySearchIsKept() {
    jdbc.sql("UPDATE music_songs SET deezer_track_id = NULL WHERE id = 'mus-de-0001'").update();
    catalog().rememberDeezerTrack("mus-de-0001", 4242);

    Song song =
        catalog().pick(Optional.of("deutsch"), Optional.empty(), 162, Set.of()).stream()
            .filter(picked -> picked.id().equals("mus-de-0001"))
            .findFirst()
            .orElseThrow();

    assertThat(song.deezerTrackId()).isEqualTo(4242L);
  }

  @Test
  void excludedSongsAreNotPicked() {
    assertThat(
            catalog().pick(Optional.of("neunziger"), Optional.empty(), 200, Set.of("mus-90-0002")))
        .extracting(Song::id)
        .doesNotContain("mus-90-0002");
  }
}

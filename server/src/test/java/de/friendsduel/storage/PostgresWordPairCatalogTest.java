package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.undercover.UndercoverPack;
import de.friendsduel.undercover.WordPair;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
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
class PostgresWordPairCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final int ALL_PAIRS = 631;

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresWordPairCatalog catalog =
      new PostgresWordPairCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsAllReviewedPairsOfThe5PacksEnabled(CapturedOutput log) {
    assertThat(catalog.packs())
        .containsExactly(
            new UndercoverPack("essen-trinken", "Essen & Trinken", 138),
            new UndercoverPack("alltag", "Alltag & Zuhause", 137),
            new UndercoverPack("tiere-natur", "Tiere, Natur & Orte", 123),
            new UndercoverPack("freizeit", "Freizeit, Sport & Kultur", 119),
            new UndercoverPack("knifflig", "Knifflig: feine Unterschiede", 114));
    assertThat(pairsInTheDatabase()).isEqualTo(ALL_PAIRS);
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void kaffeeAndTeeArePairUcEt0001OfEssenTrinken() {
    jdbc.sql("UPDATE undercover_pairs SET enabled = false WHERE id <> 'uc-et-0001'").update();

    assertThat(catalog.pick(Optional.empty(), 1, Set.of()))
        .containsExactly(new WordPair("uc-et-0001", "essen-trinken", "Kaffee", "Tee", "leicht"));
  }

  @Test
  void aPairDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE undercover_pairs SET enabled = false WHERE id = 'uc-et-0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(
            restarted
                .sql("SELECT enabled FROM undercover_pairs WHERE id = 'uc-et-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
    assertThat(restarted.sql("SELECT count(*) FROM undercover_pairs").query(Integer.class).single())
        .isEqualTo(ALL_PAIRS);
  }

  @Test
  void aPackWithoutSelectablePairsIsLeftOutOfPacksButNamedWith0InAllPacks() {
    jdbc.sql("UPDATE undercover_pairs SET enabled = false WHERE pack = 'knifflig'").update();

    assertThat(catalog.packs()).extracting(UndercoverPack::id).doesNotContain("knifflig");
    assertThat(catalog.allPacks())
        .contains(new UndercoverPack("knifflig", "Knifflig: feine Unterschiede", 0));
  }

  @Test
  void aPairWithTwoEqualWordsIsNeverPickedButStaysInTheCatalog(CapturedOutput log) {
    jdbc.sql(
            "UPDATE undercover_pairs SET content = jsonb_set(content, '{undercover}', '\"KAFFEE\"')"
                + " WHERE id = 'uc-et-0001'")
        .update();

    assertThat(catalog.pick(Optional.empty(), ALL_PAIRS, Set.of()))
        .hasSize(ALL_PAIRS - 1)
        .extracting(WordPair::id)
        .doesNotContain("uc-et-0001");
    assertThat(pairsInTheDatabase()).isEqualTo(ALL_PAIRS);
    assertThat(log).contains("uc-et-0001").contains("Die beiden Wörter sind gleich.");
  }

  @Test
  void anUnreadablePairIsLeftOut(CapturedOutput log) {
    jdbc.sql(
            "UPDATE undercover_pairs SET content = '{\"civilian\": \"Kaffee\"}' WHERE id = 'uc-et-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new UndercoverPack("essen-trinken", "Essen & Trinken", 137));
    assertThat(log).contains("Undercover word pair uc-et-0001 could not be read");
  }

  @Test
  void askedFor3PairsOfAPackWithOnly1SelectableItFillsUpFromOtherPacks() {
    jdbc.sql(
            "UPDATE undercover_pairs SET enabled = false"
                + " WHERE pack = 'essen-trinken' AND id <> 'uc-et-0001'")
        .update();

    List<WordPair> picked = catalog.pick(Optional.of("essen-trinken"), 3, Set.of());

    assertThat(picked).hasSize(3).extracting(WordPair::id).doesNotHaveDuplicates();
    assertThat(picked.getFirst().id()).isEqualTo("uc-et-0001");
  }

  @Test
  void anExcludedPairIsNotPicked() {
    assertThat(catalog.pick(Optional.of("essen-trinken"), 138, Set.of("uc-et-0002")))
        .extracting(WordPair::id)
        .doesNotContain("uc-et-0002");
  }

  @Test
  void neverPlayedPairsComeFirst() {
    jdbc.sql(
            """
            INSERT INTO undercover_usage (pair_id, last_asked_at, times_asked)
            SELECT id, now(), 1 FROM undercover_pairs
            WHERE pack = 'essen-trinken' AND id NOT IN ('uc-et-0001', 'uc-et-0002')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("essen-trinken"), 2, Set.of()))
        .extracting(WordPair::id)
        .containsExactlyInAnyOrder("uc-et-0001", "uc-et-0002");
  }

  @Test
  void aPairMarkedTwiceIsNotedTwiceAfterARestartAndComesLast() {
    catalog.markAsked("uc-et-0002");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markAsked("uc-et-0002");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresWordPairCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_asked, last_asked_at FROM undercover_usage"
                        + " WHERE pair_id = 'uc-et-0002'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("essen-trinken"), 138, Set.of()))
        .last()
        .extracting(WordPair::id)
        .isEqualTo("uc-et-0002");
  }

  @Test
  void markingAnUnknownPairLeavesTheCatalogUnchanged() {
    catalog.markAsked("uc-xx-9999");

    assertThat(jdbc.sql("SELECT count(*) FROM undercover_usage").query(Integer.class).single())
        .isZero();
  }

  private int pairsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM undercover_pairs").query(Integer.class).single();
  }
}

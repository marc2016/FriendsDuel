package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import de.friendsduel.taboo.TabooPack;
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
class PostgresTabooCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresTabooCatalog catalog =
      new PostgresTabooCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsAllReviewedCardsOfThe5PacksEnabled(CapturedOutput log) {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM taboo_cards WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("alltag", 387),
            entry("freizeit", 381),
            entry("natur-wissen", 391),
            entry("profis", 328),
            entry("film-popkultur", 95));
    assertThat(catalog.packs())
        .containsExactly(
            new TabooPack("alltag", "Alltag & Zuhause", 387),
            new TabooPack("freizeit", "Freizeit, Sport & Reisen", 381),
            new TabooPack("natur-wissen", "Natur, Tiere & Wissen", 391),
            new TabooPack("profis", "Für Profis: Abstraktes & Redewendungen", 328),
            new TabooPack("film-popkultur", "Film, Serien & Popkultur", 95));
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void zahnbuersteIsInAlltagWithAForbiddenWordAndItsFormsAndThePartsOfTheTerm() {
    jdbc.sql("UPDATE taboo_cards SET enabled = false WHERE id <> 'tab-al-0001'").update();

    TabooCard picked = catalog.pick(Optional.empty(), 1, Set.of()).getFirst();

    assertThat(picked.pack()).isEqualTo("alltag");
    assertThat(picked.term()).isEqualTo("Zahnbürste");
    assertThat(picked.forbidden()).contains(new ForbiddenWord("Mund", List.of("Münder")));
    assertThat(picked.termParts()).containsExactly("Zahn", "Zähne");
  }

  @Test
  void aCardDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE taboo_cards SET enabled = false WHERE id = 'tab-al-0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(
            restarted
                .sql("SELECT enabled FROM taboo_cards WHERE id = 'tab-al-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void aPackWhoseCardsAreAllDisabledIsNamedOnlyAmongAllPacksWith0() {
    jdbc.sql("UPDATE taboo_cards SET enabled = false WHERE pack = 'profis'").update();

    assertThat(catalog.packs()).extracting(TabooPack::id).doesNotContain("profis");
    assertThat(catalog.allPacks())
        .contains(new TabooPack("profis", "Für Profis: Abstraktes & Redewendungen", 0));
  }

  @Test
  void aCardMadeInvalidIsLeftOutStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE taboo_cards SET content = jsonb_set(content, '{difficulty}', '\"extrem\"')"
                + " WHERE id = 'tab-al-0001'")
        .update();

    assertThat(catalog.packs()).contains(new TabooPack("alltag", "Alltag & Zuhause", 386));
    assertThat(jdbc.sql("SELECT count(*) FROM taboo_cards").query(Integer.class).single())
        .isEqualTo(1582);
    assertThat(log).contains("tab-al-0001").contains("Die Schwierigkeit „extrem“ gibt es nicht");
  }

  @Test
  void askedFor5CardsOfAPackWith2SelectableItFillsUpFromTheOthers() {
    jdbc.sql(
            "UPDATE taboo_cards SET enabled = false"
                + " WHERE pack = 'profis' AND id NOT IN ('tab-pr-0001', 'tab-pr-0002')")
        .update();

    List<TabooCard> picked = catalog.pick(Optional.of("profis"), 5, Set.of());

    assertThat(picked).hasSize(5).extracting(TabooCard::id).doesNotHaveDuplicates();
    assertThat(picked)
        .filteredOn(card -> card.pack().equals("profis"))
        .extracting(TabooCard::id)
        .containsExactlyInAnyOrder("tab-pr-0001", "tab-pr-0002");
  }

  @Test
  void anExcludedCardIsNotPicked() {
    assertThat(catalog.pick(Optional.of("alltag"), 387, Set.of("tab-al-0002")))
        .extracting(TabooCard::id)
        .doesNotContain("tab-al-0002");
  }

  @Test
  void neverDrawnCardsComeFirst() {
    jdbc.sql(
            """
            INSERT INTO taboo_usage (card_id, last_drawn_at, times_drawn)
            SELECT id, now(), 1 FROM taboo_cards
            WHERE pack = 'alltag' AND id NOT IN ('tab-al-0001', 'tab-al-0002')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("alltag"), 2, Set.of()))
        .extracting(TabooCard::id)
        .containsExactlyInAnyOrder("tab-al-0001", "tab-al-0002");
  }

  @Test
  void aCardDrawnTwiceIsStillNotedAfterARestartAndComesLast() {
    catalog.markDrawn("tab-al-0002");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markDrawn("tab-al-0002");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresTabooCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_drawn, last_drawn_at FROM taboo_usage"
                        + " WHERE card_id = 'tab-al-0002'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("alltag"), 387, Set.of()))
        .last()
        .extracting(TabooCard::id)
        .isEqualTo("tab-al-0002");
  }

  @Test
  void markingAnUnknownCardAsDrawnChangesNothing() {
    catalog.markDrawn("tab-xx-9999");

    assertThat(jdbc.sql("SELECT count(*) FROM taboo_usage").query(Integer.class).single()).isZero();
  }
}

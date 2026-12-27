package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordEntry;
import de.friendsduel.words.WordPack;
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
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(OutputCaptureExtension.class)
class PostgresWordCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresWordCatalog catalog =
      new PostgresWordCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsAllReviewedCategoriesOfThe4PacksEnabled() {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM word_categories WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("klassiker", 10),
            entry("essen-trinken", 8),
            entry("alltag-zuhause", 12),
            entry("freizeit-kultur", 11));
    assertThat(categoriesInTheDatabase()).isEqualTo(41);
    assertThat(
            jdbc.sql(
                    """
                    SELECT content->>'name', word_packs.name,
                      content->'letters' @> '[{"letter": "A",
                        "entries": [{"text": "Aachen", "likely": true}]}]'
                    FROM word_categories JOIN word_packs ON word_packs.id = pack
                    WHERE word_categories.id = 'slf-kl-stadt'
                    """)
                .query(
                    (row, number) -> List.of(row.getString(1), row.getString(2), row.getBoolean(3)))
                .single())
        .containsExactly("Stadt", "Klassiker", true);
  }

  @Test
  void aCategoryDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE word_categories SET enabled = false WHERE id = 'slf-kl-pflanze'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(restarted.sql("SELECT id FROM word_categories").query(String.class).list())
        .hasSize(41)
        .contains("slf-kl-stadt", "slf-kl-pflanze", "slf-fk-hobby");
    assertThat(
            restarted
                .sql("SELECT enabled FROM word_categories WHERE id = 'slf-kl-pflanze'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void thePacksOfTheStartCategoriesAreNamedInTheirOrderEachWithItsNumberOfCategories() {
    assertThat(catalog.packs())
        .containsExactly(
            new WordPack("klassiker", "Klassiker", 10),
            new WordPack("essen-trinken", "Essen & Trinken", 8),
            new WordPack("alltag-zuhause", "Alltag & Zuhause", 12),
            new WordPack("freizeit-kultur", "Freizeit & Kultur", 11));
  }

  @Test
  void whenAllCategoriesOfFreizeitKulturAreDisabledOnlyTheOther3PacksAreNamed() {
    jdbc.sql("UPDATE word_categories SET enabled = false WHERE pack = 'freizeit-kultur'").update();

    assertThat(catalog.packs())
        .extracting(WordPack::name)
        .containsExactly("Klassiker", "Essen & Trinken", "Alltag & Zuhause");
  }

  @Test
  void allPacksAlsoNamesAPackWithoutSelectableCategoriesWith0() {
    jdbc.sql("UPDATE word_categories SET enabled = false WHERE pack = 'freizeit-kultur'").update();

    assertThat(catalog.allPacks())
        .containsExactly(
            new WordPack("klassiker", "Klassiker", 10),
            new WordPack("essen-trinken", "Essen & Trinken", 8),
            new WordPack("alltag-zuhause", "Alltag & Zuhause", 12),
            new WordPack("freizeit-kultur", "Freizeit & Kultur", 0));
  }

  @Test
  void aCategoryWithoutANameIsNeverPickedFromTheWholeCatalogButStaysInTheCatalog() {
    jdbc.sql(
            "UPDATE word_categories SET content = jsonb_set(content, '{name}', '\"\"')"
                + " WHERE id = 'slf-kl-beruf'")
        .update();

    assertThat(catalog.pick(Optional.empty(), 41, Set.of()))
        .hasSize(40)
        .extracting(WordCategory::id)
        .doesNotContain("slf-kl-beruf");
    assertThat(
            jdbc.sql("SELECT count(*) FROM word_categories WHERE id = 'slf-kl-beruf'")
                .query(Integer.class)
                .single())
        .isEqualTo(1);
  }

  @Test
  void aCategoryMadeInvalidIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE word_categories"
                + " SET content = jsonb_set(content, '{letters,0,letter}', '\"Q\"')"
                + " WHERE id = 'slf-kl-stadt'")
        .update();

    assertThat(catalog.packs()).contains(new WordPack("klassiker", "Klassiker", 9));
    assertThat(categoriesInTheDatabase()).isEqualTo(41);
    assertThat(log)
        .contains("slf-kl-stadt")
        .contains("Den Buchstaben Q gibt es nicht, erlaubt sind A bis Z ohne C, Q, X und Y.");
  }

  @Test
  void aCategoryMadeInvalidIsCheckedOnlyOnceWhileThePacksAreNamedAgainAndAgain(CapturedOutput log) {
    jdbc.sql(
            "UPDATE word_categories"
                + " SET content = jsonb_set(content, '{letters,0,letter}', '\"Q\"')"
                + " WHERE id = 'slf-kl-stadt'")
        .update();

    catalog.packs();
    catalog.allPacks();
    catalog.packs();

    assertThat(log.getAll().split("Word category slf-kl-stadt is left out", -1)).hasSize(2);
  }

  @Test
  void aCategoryMadeInvalidAfterThePacksWereNamedIsNoLongerCounted() {
    assertThat(catalog.packs()).contains(new WordPack("klassiker", "Klassiker", 10));

    jdbc.sql(
            "UPDATE word_categories"
                + " SET content = jsonb_set(content, '{letters,0,letter}', '\"Q\"')"
                + " WHERE id = 'slf-kl-stadt'")
        .update();

    assertThat(catalog.packs()).contains(new WordPack("klassiker", "Klassiker", 9));
  }

  @Test
  void allReviewedStartCategoriesAreValid(CapturedOutput log) {
    assertThat(catalog.packs().stream().mapToInt(WordPack::selectableCategories).sum())
        .isEqualTo(41);
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void anUnreadableCategoryIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE word_categories"
                + " SET content = jsonb_set(content, '{letters,0,entries,0,likely}', '\"viel\"')"
                + " WHERE id = 'slf-et-gericht'")
        .update();

    assertThat(catalog.packs()).contains(new WordPack("essen-trinken", "Essen & Trinken", 7));
    assertThat(categoriesInTheDatabase()).isEqualTo(41);
    assertThat(log).contains("Word category slf-et-gericht could not be read").contains("viel");
  }

  @Test
  void aCategoryWithoutNameInItsDocumentIsUnreadable(CapturedOutput log) {
    jdbc.sql("UPDATE word_categories SET content = content - 'name' WHERE id = 'slf-et-gericht'")
        .update();

    assertThat(catalog.packs()).contains(new WordPack("essen-trinken", "Essen & Trinken", 7));
    assertThat(log).contains("Word category slf-et-gericht could not be read");
  }

  @Test
  void aDisabledPflanzeIsNotAmongAllSelectableCategoriesOfKlassiker() {
    jdbc.sql("UPDATE word_categories SET enabled = false WHERE id = 'slf-kl-pflanze'").update();

    List<WordCategory> picked = pickAllSelectableOf("klassiker");

    assertThat(picked).hasSize(9).allMatch(category -> category.pack().equals("klassiker"));
    assertThat(picked).extracting(WordCategory::name).doesNotContain("Pflanze");
  }

  @Test
  void pflanzeEnabledAgainIsAgainAmongAllSelectableCategoriesOfKlassiker() {
    jdbc.sql("UPDATE word_categories SET enabled = false WHERE id = 'slf-kl-pflanze'").update();
    jdbc.sql("UPDATE word_categories SET enabled = true WHERE id = 'slf-kl-pflanze'").update();

    assertThat(pickAllSelectableOf("klassiker")).extracting(WordCategory::name).contains("Pflanze");
  }

  @Test
  void askedFor13CategoriesOfFreizeitKulturWithItsPack11ItDeliversThese11And2FromOtherPacks() {
    List<WordCategory> picked = catalog.pick(Optional.of("freizeit-kultur"), 13, Set.of());

    assertThat(picked).hasSize(13).extracting(WordCategory::id).doesNotHaveDuplicates();
    assertThat(picked)
        .filteredOn(category -> category.pack().equals("freizeit-kultur"))
        .hasSize(11)
        .extracting(WordCategory::id)
        .contains("slf-fk-sportart", "slf-fk-instrument", "slf-fk-spiel", "slf-fk-hobby");
    assertThat(picked)
        .filteredOn(category -> !category.pack().equals("freizeit-kultur"))
        .hasSize(2);
  }

  @Test
  void anExcludedStadtIsNotAmongAllSelectableCategoriesOfKlassiker() {
    List<WordCategory> picked = catalog.pick(Optional.of("klassiker"), 10, Set.of("slf-kl-stadt"));

    assertThat(picked).extracting(WordCategory::name).doesNotContain("Stadt");
  }

  @Test
  void askedFor5CategoriesFromACatalogWith3SelectableItDeliversExactlyThese3EachOnce() {
    jdbc.sql(
            "UPDATE word_categories SET enabled = false"
                + " WHERE id NOT IN ('slf-kl-stadt', 'slf-et-gericht', 'slf-fk-hobby')")
        .update();

    assertThat(catalog.pick(Optional.empty(), 5, Set.of()))
        .extracting(WordCategory::id)
        .containsExactlyInAnyOrder("slf-kl-stadt", "slf-et-gericht", "slf-fk-hobby");
  }

  @Test
  void whenNoWordCategoryIsSelectableNoneIsPicked() {
    jdbc.sql("UPDATE word_categories SET enabled = false").update();

    assertThat(catalog.pick(Optional.of("klassiker"), 5, Set.of())).isEmpty();
  }

  @Test
  void whenAllCategoriesOfEssenTrinkenButTwoWerePlayedThe2NeverPlayedArePicked() {
    jdbc.sql(
            """
            INSERT INTO word_category_usage (category_id, last_played_at, times_played)
            SELECT id, now(), 1 FROM word_categories
            WHERE pack = 'essen-trinken' AND id NOT IN ('slf-et-getraenk', 'slf-et-gewuerz')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("essen-trinken"), 2, Set.of()))
        .extracting(WordCategory::id)
        .containsExactlyInAnyOrder("slf-et-getraenk", "slf-et-gewuerz");
  }

  @Test
  void whenAllCategoriesOfAPackWerePlayedTheOnePlayedAMonthAgoIsPickedBeforeThoseOfLastWeek() {
    jdbc.sql(
            """
            INSERT INTO word_category_usage (category_id, last_played_at, times_played)
            SELECT id,
              CASE WHEN id = 'slf-az-kleidung' THEN now() - interval '1 month'
                ELSE now() - interval '1 day' END,
              1
            FROM word_categories WHERE pack = 'alltag-zuhause'
            """)
        .update();

    assertThat(catalog.pick(Optional.of("alltag-zuhause"), 1, Set.of()))
        .extracting(WordCategory::id)
        .containsExactly("slf-az-kleidung");
  }

  @Test
  void werkzeugJustMarkedAsPlayedComesLastWhenAllCategoriesOfAlltagZuhauseArePicked() {
    catalog.markPlayed("slf-az-werkzeug");

    assertThat(pickAllSelectableOf("alltag-zuhause"))
        .hasSize(12)
        .last()
        .extracting(WordCategory::name)
        .isEqualTo("Werkzeug");
  }

  @Test
  void werkzeugMarkedAsPlayedTwiceIsStillNotedAsPlayedTwiceAtTheSecondTimeAfterARestart() {
    catalog.markPlayed("slf-az-werkzeug");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markPlayed("slf-az-werkzeug");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresWordCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_played, last_played_at FROM word_category_usage"
                        + " WHERE category_id = 'slf-az-werkzeug'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("alltag-zuhause"), 12, Set.of()))
        .last()
        .extracting(WordCategory::id)
        .isEqualTo("slf-az-werkzeug");
  }

  @Test
  void markingTheUnknownCategorySlfXxUnbekanntAsPlayedLeavesTheCatalogUnchanged() {
    catalog.markPlayed("slf-xx-unbekannt");

    assertThat(jdbc.sql("SELECT count(*) FROM word_category_usage").query(Integer.class).single())
        .isZero();
    assertThat(categoriesInTheDatabase()).isEqualTo(41);
  }

  @Test
  void markingAnIdTooLongForTheCatalogAsPlayedIsAnError() {
    assertThatThrownBy(() -> catalog.markPlayed("s".repeat(33)))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  @Test
  void aPickedCategoryComesWithAllItsLettersDifficultiesAndEntriesWithForms() {
    WordCategory picked =
        catalog.pick(Optional.of("klassiker"), 10, Set.of()).stream()
            .filter(category -> category.id().equals("slf-kl-land"))
            .findFirst()
            .orElseThrow();

    assertThat(picked.pack()).isEqualTo("klassiker");
    assertThat(picked.name()).isEqualTo("Land");
    assertThat(picked.description()).isEqualTo("Unabhängige Staaten");
    assertThat(picked.letters()).hasSize(22);
    assertThat(picked.letters().getFirst().letter()).isEqualTo("A");
    assertThat(picked.letters().getFirst().difficulty()).isEqualTo("leicht");
    assertThat(picked.letters().getFirst().entries())
        .hasSize(13)
        .contains(
            new WordEntry("slf-kl-land-0010", "Antigua und Barbuda", List.of("Antigua"), false));
  }

  private List<WordCategory> pickAllSelectableOf(String pack) {
    int selectable =
        catalog.allPacks().stream()
            .filter(named -> named.id().equals(pack))
            .mapToInt(WordPack::selectableCategories)
            .sum();
    return catalog.pick(Optional.of(pack), selectable, Set.of());
  }

  private int categoriesInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM word_categories").query(Integer.class).single();
  }
}

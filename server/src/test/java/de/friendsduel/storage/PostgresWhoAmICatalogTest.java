package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.whoami.WhoAmIPack;
import de.friendsduel.whoami.WhoAmITerm;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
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
class PostgresWhoAmICatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresWhoAmICatalog catalog =
      new PostgresWhoAmICatalog(jdbc, JSON, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsAllReviewedTermsOfThe5PacksEnabledExceptThoseSwitchedOff() {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM whoami_terms WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("promis", 213),
            entry("geschichte", 129),
            entry("figuren", 199),
            entry("tiere", 190),
            entry("dinge", 287));
    assertThat(termsInTheDatabase()).isEqualTo(1030);
    assertThat(
            jdbc.sql(
                    """
                    SELECT name, content->>'term', content->>'category', content->'accepted'
                    FROM whoami_terms JOIN whoami_packs ON whoami_packs.id = pack
                    WHERE whoami_terms.id = 'wer-pr-0001'
                    """)
                .query((row, number) ->
                    List.of(row.getString(1), row.getString(2), row.getString(3), row.getString(4)))
                .single())
        .containsExactly(
            "Promis & Stars",
            "Angela Merkel",
            "Person",
            "[\"Angela Merkel\", \"Merkel\", \"Angie\"]");
  }

  @Test
  void theTermsSwitchedOffForTheContentRuleStayInTheCatalogButAreNeverPicked() {
    List<String> switchedOff =
        List.of(
            "wer-gk-0089",
            "wer-gk-0091",
            "wer-gk-0093",
            "wer-gk-0095",
            "wer-gk-0098",
            "wer-gk-0099",
            "wer-gk-0107",
            "wer-gk-0111",
            "wer-gk-0116",
            "wer-gk-0127",
            "wer-gk-0128",
            "wer-pr-0016");

    assertThat(jdbc.sql("SELECT id FROM whoami_terms WHERE NOT enabled").query(String.class).list())
        .containsExactlyInAnyOrderElementsOf(switchedOff);
    assertThat(catalog.pick(Optional.empty(), 1030, Set.of()))
        .extracting(WhoAmITerm::id)
        .doesNotContainAnyElementsOf(switchedOff);
  }

  @Test
  void aTermDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false WHERE id = 'wer-pr-0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(restarted.sql("SELECT count(*) FROM whoami_terms").query(Integer.class).single())
        .isEqualTo(1030);
    assertThat(
            restarted
                .sql("SELECT enabled FROM whoami_terms WHERE id = 'wer-pr-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void allEnabledStartTermsAreValid(CapturedOutput log) {
    assertThat(catalog.packs().stream().mapToInt(WhoAmIPack::selectableTerms).sum())
        .isEqualTo(1018);
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void thePacksOfTheStartTermsAreNamedInTheirOrderEachWithItsNumberOfTerms() {
    assertThat(catalog.packs())
        .containsExactly(
            new WhoAmIPack("promis", "Promis & Stars", 213),
            new WhoAmIPack("geschichte", "Köpfe der Geschichte", 129),
            new WhoAmIPack("figuren", "Figuren aus Film, Buch & Märchen", 199),
            new WhoAmIPack("tiere", "Tierreich", 190),
            new WhoAmIPack("dinge", "Dinge des Alltags", 287));
  }

  @Test
  void whenAllTermsOfTierreichAreDisabledOnlyTheOther4PacksAreNamed() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false WHERE pack = 'tiere'").update();

    assertThat(catalog.packs())
        .extracting(WhoAmIPack::name)
        .containsExactly(
            "Promis & Stars",
            "Köpfe der Geschichte",
            "Figuren aus Film, Buch & Märchen",
            "Dinge des Alltags");
  }

  @Test
  void allPacksAlsoNamesAPackWithoutSelectableTermsWith0() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false WHERE pack = 'tiere'").update();

    assertThat(catalog.allPacks())
        .containsExactly(
            new WhoAmIPack("promis", "Promis & Stars", 213),
            new WhoAmIPack("geschichte", "Köpfe der Geschichte", 129),
            new WhoAmIPack("figuren", "Figuren aus Film, Buch & Märchen", 199),
            new WhoAmIPack("tiere", "Tierreich", 0),
            new WhoAmIPack("dinge", "Dinge des Alltags", 287));
  }

  @Test
  void aTermMadeInvalidIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE whoami_terms SET content = jsonb_set(content, '{category}', '\"Pflanze\"')"
                + " WHERE id = 'wer-ti-0001'")
        .update();

    assertThat(catalog.packs()).contains(new WhoAmIPack("tiere", "Tierreich", 189));
    assertThat(termsInTheDatabase()).isEqualTo(1030);
    assertThat(log).contains("wer-ti-0001").contains("Die Kategorie „Pflanze“ gibt es nicht");
  }

  @Test
  void aTermWithoutFormsInItsDocumentIsUnreadable(CapturedOutput log) {
    jdbc.sql("UPDATE whoami_terms SET content = content - 'accepted' WHERE id = 'wer-ti-0001'")
        .update();

    assertThat(catalog.packs()).contains(new WhoAmIPack("tiere", "Tierreich", 189));
    assertThat(log).contains("Term wer-ti-0001 could not be read");
  }

  @Test
  void aTermWithoutTraitsIsStillSelectable() {
    jdbc.sql(
            "UPDATE whoami_terms SET content = content - 'traits'"
                + " WHERE id IN ('wer-ti-0001', 'wer-ti-0002')")
        .update();
    jdbc.sql(
            "UPDATE whoami_terms SET content = jsonb_set(content, '{traits}', 'null')"
                + " WHERE id = 'wer-ti-0002'")
        .update();

    assertThat(catalog.packs()).contains(new WhoAmIPack("tiere", "Tierreich", 190));
    assertThat(catalog.pick(Optional.of("tiere"), 190, Set.of()))
        .filteredOn(term -> Set.of("wer-ti-0001", "wer-ti-0002").contains(term.id()))
        .extracting(WhoAmITerm::traits)
        .containsExactly(Map.of(), Map.of());
  }

  @Test
  void aTermWithANullFormIsUnreadable(CapturedOutput log) {
    jdbc.sql(
            "UPDATE whoami_terms SET content = jsonb_set(content, '{accepted,0}', 'null')"
                + " WHERE id = 'wer-ti-0001'")
        .update();

    assertThat(catalog.packs()).contains(new WhoAmIPack("tiere", "Tierreich", 189));
    assertThat(log).contains("Term wer-ti-0001 could not be read");
  }

  @Test
  void aDisabledTermIsNotAmongAllSelectableTermsOfTierreich() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false WHERE id = 'wer-ti-0002'").update();

    List<WhoAmITerm> picked = pickAllSelectableOf("tiere");

    assertThat(picked).hasSize(189).allMatch(term -> term.pack().equals("tiere"));
    assertThat(picked).extracting(WhoAmITerm::id).doesNotContain("wer-ti-0002");
  }

  @Test
  void aTermEnabledAgainIsAgainAmongAllSelectableTermsOfItsPack() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false WHERE id = 'wer-ti-0002'").update();
    jdbc.sql("UPDATE whoami_terms SET enabled = true WHERE id = 'wer-ti-0002'").update();

    assertThat(pickAllSelectableOf("tiere")).extracting(WhoAmITerm::id).contains("wer-ti-0002");
  }

  @Test
  void aTermOfTheCategoryPflanzeIsNeverPickedFromTheWholeCatalogButStaysInTheCatalog() {
    jdbc.sql(
            "UPDATE whoami_terms SET content = jsonb_set(content, '{category}', '\"Pflanze\"')"
                + " WHERE id = 'wer-ti-0002'")
        .update();

    assertThat(catalog.pick(Optional.empty(), 1030, Set.of()))
        .hasSize(1017)
        .extracting(WhoAmITerm::id)
        .doesNotContain("wer-ti-0002");
    assertThat(
            jdbc.sql("SELECT count(*) FROM whoami_terms WHERE id = 'wer-ti-0002'")
                .query(Integer.class)
                .single())
        .isEqualTo(1);
  }

  @Test
  void askedFor5TermsOfTierreichWithOnly2SelectableItDeliversThese2And3FromOtherPacks() {
    jdbc.sql(
            "UPDATE whoami_terms SET enabled = false"
                + " WHERE pack = 'tiere' AND id NOT IN ('wer-ti-0001', 'wer-ti-0002')")
        .update();

    List<WhoAmITerm> picked = catalog.pick(Optional.of("tiere"), 5, Set.of());

    assertThat(picked).hasSize(5).extracting(WhoAmITerm::id).doesNotHaveDuplicates();
    assertThat(picked)
        .filteredOn(term -> term.pack().equals("tiere"))
        .extracting(WhoAmITerm::id)
        .containsExactlyInAnyOrder("wer-ti-0001", "wer-ti-0002");
    assertThat(picked).filteredOn(term -> !term.pack().equals("tiere")).hasSize(3);
  }

  @Test
  void anExcludedTermIsNotAmongAllSelectableTermsOfTierreich() {
    List<WhoAmITerm> picked = catalog.pick(Optional.of("tiere"), 190, Set.of("wer-ti-0002"));

    assertThat(picked).extracting(WhoAmITerm::id).doesNotContain("wer-ti-0002");
  }

  @Test
  void askedFor5TermsFromACatalogWith3SelectableItDeliversExactlyThese3EachOnce() {
    jdbc.sql(
            "UPDATE whoami_terms SET enabled = false"
                + " WHERE id NOT IN ('wer-pr-0001', 'wer-ti-0001', 'wer-di-0001')")
        .update();

    assertThat(catalog.pick(Optional.empty(), 5, Set.of()))
        .extracting(WhoAmITerm::id)
        .containsExactlyInAnyOrder("wer-pr-0001", "wer-ti-0001", "wer-di-0001");
  }

  @Test
  void whenNoTermIsSelectableNoneIsPicked() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false").update();

    assertThat(catalog.pick(Optional.of("tiere"), 5, Set.of())).isEmpty();
  }

  @Test
  void whenAllTermsOfTierreichButTwoWerePlayedThe2NeverPlayedArePicked() {
    jdbc.sql(
            """
            INSERT INTO whoami_usage (term_id, last_played_at, times_played)
            SELECT id, now(), 1 FROM whoami_terms
            WHERE pack = 'tiere' AND id NOT IN ('wer-ti-0001', 'wer-ti-0002')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("tiere"), 2, Set.of()))
        .extracting(WhoAmITerm::id)
        .containsExactlyInAnyOrder("wer-ti-0001", "wer-ti-0002");
  }

  @Test
  void whenAllTermsOfAPackWerePlayedTheOnePlayedAMonthAgoIsPickedBeforeThoseOfLastWeek() {
    jdbc.sql(
            """
            INSERT INTO whoami_usage (term_id, last_played_at, times_played)
            SELECT id,
              CASE WHEN id = 'wer-gk-0042' THEN now() - interval '1 month'
                ELSE now() - interval '1 day' END,
              1
            FROM whoami_terms WHERE pack = 'geschichte'
            """)
        .update();

    assertThat(catalog.pick(Optional.of("geschichte"), 1, Set.of()))
        .extracting(WhoAmITerm::id)
        .containsExactly("wer-gk-0042");
  }

  @Test
  void aTermJustMarkedAsPlayedComesLastWhenAllTermsOfTierreichArePicked() {
    catalog.markPlayed("wer-ti-0002");

    assertThat(pickAllSelectableOf("tiere"))
        .hasSize(190)
        .last()
        .extracting(WhoAmITerm::id)
        .isEqualTo("wer-ti-0002");
  }

  @Test
  void aTermMarkedAsPlayedTwiceIsStillNotedAsPlayedTwiceAtTheSecondTimeAfterARestart() {
    catalog.markPlayed("wer-ti-0002");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markPlayed("wer-ti-0002");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresWhoAmICatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_played, last_played_at FROM whoami_usage"
                        + " WHERE term_id = 'wer-ti-0002'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("tiere"), 190, Set.of()))
        .last()
        .extracting(WhoAmITerm::id)
        .isEqualTo("wer-ti-0002");
  }

  @Test
  void markingTheUnknownTermWerXx9999AsPlayedLeavesTheCatalogUnchanged() {
    catalog.markPlayed("wer-xx-9999");

    assertThat(jdbc.sql("SELECT count(*) FROM whoami_usage").query(Integer.class).single())
        .isZero();
    assertThat(termsInTheDatabase()).isEqualTo(1030);
  }

  @Test
  void markingAnIdTooLongForTheCatalogAsPlayedIsAnError() {
    assertThatThrownBy(() -> catalog.markPlayed("w".repeat(17)))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  @Test
  void aPickedTermComesWithItsTermCategoryDifficultyFormsAndTraits() {
    jdbc.sql("UPDATE whoami_terms SET enabled = false WHERE id <> 'wer-pr-0001'").update();

    WhoAmITerm picked = catalog.pick(Optional.empty(), 1, Set.of()).getFirst();

    assertThat(picked)
        .isEqualTo(
            new WhoAmITerm(
                "wer-pr-0001",
                "promis",
                "Angela Merkel",
                "Person",
                "leicht",
                List.of("Angela Merkel", "Merkel", "Angie"),
                Map.of(
                    "echt", true,
                    "mensch", true,
                    "weiblich", true,
                    "land", "Deutschland",
                    "dach", true,
                    "lebt", true,
                    "bereich", "Politik")));
  }

  @Test
  void aTermOfAPackThatDoesNotExistCannotBeStored() {
    assertThatThrownBy(() ->
            jdbc.sql(
                    "INSERT INTO whoami_terms (id, pack, content)"
                        + " SELECT 'wer-xx-0001', 'pflanzen', content FROM whoami_terms"
                        + " WHERE id = 'wer-ti-0001'")
                .update())
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  private List<WhoAmITerm> pickAllSelectableOf(String pack) {
    int selectable =
        catalog.allPacks().stream()
            .filter(named -> named.id().equals(pack))
            .mapToInt(WhoAmIPack::selectableTerms)
            .sum();
    return catalog.pick(Optional.of(pack), selectable, Set.of());
  }

  private int termsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM whoami_terms").query(Integer.class).single();
  }
}

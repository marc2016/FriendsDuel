package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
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
class PostgresQuestionCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresQuestionCatalog catalog =
      new PostgresQuestionCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void
      onTheFirstStartTheCatalogHolds571QuestionsAllEnabledExceptTheOneSwitchedOffForTheContentRule() {
    assertThat(
            jdbc.sql("SELECT category, count(*) FROM questions WHERE enabled GROUP BY category")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("essen-trinken", 65),
            entry("feste-feiern", 65),
            entry("unterwegs-urlaub", 64),
            entry("zuhause-familie", 65),
            entry("freizeit-sport", 65),
            entry("arbeit-schule", 65),
            entry("alltag", 65),
            entry("it", 65),
            entry("medien-popkultur", 51));
    assertThat(questionsInTheDatabase()).isEqualTo(571);
    assertThat(
            jdbc.sql(
                    """
                    SELECT category, content->>'question', content->'answers'->0->>'id',
                      content->'answers'->0->>'text', (content->'answers'->0->>'points')::int,
                      content->'answers'->0->'synonyms' @> '["Schlummertaste"]'
                    FROM questions WHERE id = 'q0001'
                    """)
                .query((row, number) ->
                    List.of(
                        row.getString(1),
                        row.getString(2),
                        row.getString(3),
                        row.getString(4),
                        row.getInt(5),
                        row.getBoolean(6)))
                .single())
        .containsExactly(
            "zuhause-familie",
            "Nenne etwas, das man morgens als Erstes macht.",
            "a1",
            "Wecker ausmachen",
            31,
            true);
  }

  @Test
  void theQuestionSwitchedOffForTheContentRuleStaysInTheCatalogButIsNeverPicked() {
    assertThat(
            jdbc.sql("SELECT enabled FROM questions WHERE id = 'q0005'")
                .query(Boolean.class)
                .single())
        .isFalse();
    assertThat(catalog.pick(Optional.empty(), 571, Set.of()))
        .extracting(CatalogQuestion::id)
        .doesNotContain("q0005");
  }

  @Test
  void aQuestionDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE questions SET enabled = false WHERE id = 'q0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(restarted.sql("SELECT count(*) FROM questions").query(Integer.class).single())
        .isEqualTo(571);
    assertThat(
            restarted
                .sql("SELECT enabled FROM questions WHERE id = 'q0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void all570EnabledStartQuestionsAreValid(CapturedOutput log) {
    assertThat(catalog.categories().stream().mapToInt(CatalogCategory::selectableQuestions).sum())
        .isEqualTo(570);
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void theCategoriesOfTheStartQuestionsAreNamedInTheirOrderEachWithItsSelectableQuestions() {
    assertThat(catalog.categories())
        .containsExactly(
            new CatalogCategory("essen-trinken", "Essen & Trinken", 65),
            new CatalogCategory("feste-feiern", "Feste & Feiern", 65),
            new CatalogCategory("unterwegs-urlaub", "Unterwegs & Urlaub", 64),
            new CatalogCategory("zuhause-familie", "Zuhause & Familie", 65),
            new CatalogCategory("freizeit-sport", "Freizeit & Sport", 65),
            new CatalogCategory("arbeit-schule", "Arbeit & Schule", 65),
            new CatalogCategory("alltag", "Alltag & Leute", 65),
            new CatalogCategory("it", "IT & Nerdkram", 65),
            new CatalogCategory("medien-popkultur", "Film, Musik & Medien", 51));
  }

  @Test
  void aCategoryWhoseQuestionsAreAllDisabledIsNotNamed() {
    jdbc.sql("UPDATE questions SET enabled = false WHERE category = 'it'").update();

    assertThat(catalog.categories())
        .extracting(CatalogCategory::name)
        .containsExactly(
            "Essen & Trinken",
            "Feste & Feiern",
            "Unterwegs & Urlaub",
            "Zuhause & Familie",
            "Freizeit & Sport",
            "Arbeit & Schule",
            "Alltag & Leute",
            "Film, Musik & Medien");
  }

  @Test
  void aQuestionMadeInvalidIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE questions SET content = jsonb_set(content, '{answers,0,points}', '99')"
                + " WHERE id = 'q0001'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("zuhause-familie", "Zuhause & Familie", 64));
    assertThat(questionsInTheDatabase()).isEqualTo(571);
    assertThat(log)
        .contains("q0001")
        .contains("Die Punktesumme 164 liegt nicht zwischen 70 und 100.");
  }

  @Test
  void anUnreadableQuestionIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE questions SET content = jsonb_set(content, '{answers,0,points}', '\"viel\"')"
                + " WHERE id = 'q0002'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("essen-trinken", "Essen & Trinken", 64));
    assertThat(questionsInTheDatabase()).isEqualTo(571);
    assertThat(log).contains("Question q0002 could not be read").contains("viel");
  }

  @Test
  void aQuestionWithoutAnswersInItsDocumentIsUnreadable(CapturedOutput log) {
    jdbc.sql("UPDATE questions SET content = '{\"question\": \"Nenne etwas.\"}' WHERE id = 'q0002'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("essen-trinken", "Essen & Trinken", 64));
    assertThat(log).contains("Question q0002 could not be read");
  }

  @Test
  void aQuestionWithANullSynonymIsUnreadable(CapturedOutput log) {
    jdbc.sql(
            "UPDATE questions SET content = jsonb_set(content, '{answers,0,synonyms,0}', 'null')"
                + " WHERE id = 'q0002'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("essen-trinken", "Essen & Trinken", 64));
    assertThat(log).contains("Question q0002 could not be read");
  }

  @Test
  void askedFor580QuestionsFromTheWholeCatalogItDeliversExactlyThe570EnabledEachOnce() {
    List<CatalogQuestion> picked = catalog.pick(Optional.empty(), 580, Set.of());

    assertThat(picked).hasSize(570);
    assertThat(picked).extracting(CatalogQuestion::id).doesNotHaveDuplicates();
  }

  @Test
  void askedFor70QuestionsOfACategoryWith65ItFillsUpWith5FromOtherCategories() {
    List<CatalogQuestion> picked = catalog.pick(Optional.of("it"), 70, Set.of());

    assertThat(picked).hasSize(70).extracting(CatalogQuestion::id).doesNotHaveDuplicates();
    assertThat(picked).filteredOn(question -> question.category().equals("it")).hasSize(65);
    assertThat(picked).filteredOn(question -> !question.category().equals("it")).hasSize(5);
  }

  @Test
  void anExcludedQuestionIsNotPickedEvenWhenAllOfItsCategoryAreAskedFor() {
    List<CatalogQuestion> picked = catalog.pick(Optional.of("it"), 65, Set.of("q0102"));

    assertThat(picked).extracting(CatalogQuestion::id).doesNotContain("q0102");
  }

  @Test
  void whenNoQuestionIsSelectableNoneIsPicked() {
    jdbc.sql("UPDATE questions SET enabled = false").update();

    assertThat(catalog.pick(Optional.of("it"), 5, Set.of())).isEmpty();
  }

  @Test
  void aDisabledQuestionIsNotPickedAmongAllSelectableQuestionsOfItsCategory() {
    jdbc.sql("UPDATE questions SET enabled = false WHERE id = 'q0102'").update();

    List<CatalogQuestion> picked = pickAllSelectableOf("it");

    assertThat(picked).hasSize(64).allMatch(question -> question.category().equals("it"));
    assertThat(picked).extracting(CatalogQuestion::id).doesNotContain("q0102");
  }

  @Test
  void aQuestionEnabledAgainIsPickedAgainAmongAllSelectableQuestionsOfItsCategory() {
    jdbc.sql("UPDATE questions SET enabled = false WHERE id = 'q0102'").update();
    jdbc.sql("UPDATE questions SET enabled = true WHERE id = 'q0102'").update();

    assertThat(pickAllSelectableOf("it")).extracting(CatalogQuestion::id).contains("q0102");
  }

  @Test
  void aQuestionWithAPointSumOf105IsNeverPickedButStaysInTheCatalog() {
    jdbc.sql(
            "UPDATE questions SET content = jsonb_set(content, '{answers,0,points}', '30')"
                + " WHERE id = 'q0102'")
        .update();

    assertThat(catalog.pick(Optional.empty(), 571, Set.of()))
        .extracting(CatalogQuestion::id)
        .doesNotContain("q0102");
    assertThat(
            jdbc.sql("SELECT count(*) FROM questions WHERE id = 'q0102'")
                .query(Integer.class)
                .single())
        .isEqualTo(1);
  }

  @Test
  void questionsNeverAskedArePickedBeforeQuestionsAskedBefore() {
    jdbc.sql(
            """
            INSERT INTO question_usage (question_id, last_asked_at, times_asked)
            SELECT id, now(), 1 FROM questions
            WHERE category = 'it' AND id NOT IN ('q0454', 'q0455')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("it"), 2, Set.of()))
        .extracting(CatalogQuestion::id)
        .containsExactlyInAnyOrder("q0454", "q0455");
  }

  @Test
  void whenAllQuestionsWereAskedTheOneAskedLongestAgoIsPickedFirst() {
    jdbc.sql(
            """
            INSERT INTO question_usage (question_id, last_asked_at, times_asked)
            SELECT id,
              CASE WHEN id = 'q0455' THEN now() - interval '1 month'
                ELSE now() - interval '1 day' END,
              1
            FROM questions WHERE category = 'it'
            """)
        .update();

    assertThat(catalog.pick(Optional.of("it"), 1, Set.of()))
        .extracting(CatalogQuestion::id)
        .containsExactly("q0455");
  }

  @Test
  void aQuestionJustMarkedAsAskedComesLastWhenAll65OfItsCategoryArePicked() {
    catalog.markAsked("q0102");

    assertThat(catalog.pick(Optional.of("it"), 65, Set.of()))
        .hasSize(65)
        .last()
        .extracting(CatalogQuestion::id)
        .isEqualTo("q0102");
  }

  @Test
  void aQuestionMarkedAsAskedTwiceIsStillNotedAsAskedTwiceAtTheSecondTimeAfterARestart() {
    catalog.markAsked("q0102");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markAsked("q0102");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresQuestionCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_asked, last_asked_at FROM question_usage"
                        + " WHERE question_id = 'q0102'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("it"), 65, Set.of()))
        .last()
        .extracting(CatalogQuestion::id)
        .isEqualTo("q0102");
  }

  @Test
  void markingAnUnknownQuestionAsAskedLeavesTheCatalogUnchanged() {
    catalog.markAsked("q9999");

    assertThat(jdbc.sql("SELECT count(*) FROM question_usage").query(Integer.class).single())
        .isZero();
    assertThat(questionsInTheDatabase()).isEqualTo(571);
  }

  @Test
  void markingAnIdTooLongForTheCatalogAsAskedIsAnError() {
    assertThatThrownBy(() -> catalog.markAsked("q".repeat(17)))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  private List<CatalogQuestion> pickAllSelectableOf(String category) {
    int selectable =
        catalog.categories().stream()
            .filter(named -> named.id().equals(category))
            .mapToInt(CatalogCategory::selectableQuestions)
            .sum();
    return catalog.pick(Optional.of(category), selectable, Set.of());
  }

  private int questionsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM questions").query(Integer.class).single();
  }
}

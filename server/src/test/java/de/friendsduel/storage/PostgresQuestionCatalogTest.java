package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.TestDatabase;
import de.friendsduel.catalog.CatalogCategory;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(OutputCaptureExtension.class)
class PostgresQuestionCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final PostgresQuestionCatalog catalog = new PostgresQuestionCatalog(jdbc, JSON);

  @Test
  void onTheFirstStartTheCatalogHolds400EnabledQuestions50InEachOfThe8Categories() {
    assertThat(
            jdbc.sql("SELECT category, count(*) FROM questions WHERE enabled GROUP BY category")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("essen-trinken", 50),
            entry("feste-feiern", 50),
            entry("unterwegs-urlaub", 50),
            entry("zuhause-familie", 50),
            entry("freizeit-sport", 50),
            entry("arbeit-schule", 50),
            entry("alltag", 50),
            entry("it", 50));
    assertThat(questionsInTheDatabase()).isEqualTo(400);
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
  void aQuestionDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE questions SET enabled = false WHERE id = 'q0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(restarted.sql("SELECT count(*) FROM questions").query(Integer.class).single())
        .isEqualTo(400);
    assertThat(
            restarted
                .sql("SELECT enabled FROM questions WHERE id = 'q0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void all400StartQuestionsAreValid(CapturedOutput log) {
    assertThat(catalog.categories().stream().mapToInt(CatalogCategory::selectableQuestions).sum())
        .isEqualTo(400);
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void theCategoriesOfTheStartQuestionsAreNamedInTheirOrderEachWith50SelectableQuestions() {
    assertThat(catalog.categories())
        .containsExactly(
            new CatalogCategory("essen-trinken", "Essen & Trinken", 50),
            new CatalogCategory("feste-feiern", "Feste & Feiern", 50),
            new CatalogCategory("unterwegs-urlaub", "Unterwegs & Urlaub", 50),
            new CatalogCategory("zuhause-familie", "Zuhause & Familie", 50),
            new CatalogCategory("freizeit-sport", "Freizeit & Sport", 50),
            new CatalogCategory("arbeit-schule", "Arbeit & Schule", 50),
            new CatalogCategory("alltag", "Alltag & Leute", 50),
            new CatalogCategory("it", "IT & Nerdkram", 50));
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
            "Alltag & Leute");
  }

  @Test
  void aQuestionMadeInvalidIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE questions SET content = jsonb_set(content, '{answers,0,points}', '99')"
                + " WHERE id = 'q0001'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("zuhause-familie", "Zuhause & Familie", 49));
    assertThat(questionsInTheDatabase()).isEqualTo(400);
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
        .contains(new CatalogCategory("essen-trinken", "Essen & Trinken", 49));
    assertThat(questionsInTheDatabase()).isEqualTo(400);
    assertThat(log).contains("Question q0002 could not be read").contains("viel");
  }

  @Test
  void aQuestionWithoutAnswersInItsDocumentIsUnreadable(CapturedOutput log) {
    jdbc.sql("UPDATE questions SET content = '{\"question\": \"Nenne etwas.\"}' WHERE id = 'q0002'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("essen-trinken", "Essen & Trinken", 49));
    assertThat(log).contains("Question q0002 could not be read");
  }

  @Test
  void aQuestionWithANullSynonymIsUnreadable(CapturedOutput log) {
    jdbc.sql(
            "UPDATE questions SET content = jsonb_set(content, '{answers,0,synonyms,0}', 'null')"
                + " WHERE id = 'q0002'")
        .update();

    assertThat(catalog.categories())
        .contains(new CatalogCategory("essen-trinken", "Essen & Trinken", 49));
    assertThat(log).contains("Question q0002 could not be read");
  }

  private int questionsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM questions").query(Integer.class).single();
  }
}

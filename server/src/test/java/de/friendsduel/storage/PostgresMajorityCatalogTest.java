package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.majority.MajorityPack;
import de.friendsduel.majority.MajorityQuestion;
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
class PostgresMajorityCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresMajorityCatalog catalog =
      new PostgresMajorityCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void
      onTheFirstStartTheCatalogHoldsAllReviewedQuestionsOfThe4PacksEnabledExceptThoseSwitchedOff() {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM majority_questions WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("alltag", 147),
            entry("essen-feiern", 145),
            entry("freizeit-unterwegs", 147),
            entry("medien-kindheit", 145));
    assertThat(questionsInTheDatabase()).isEqualTo(586);
    assertThat(
            jdbc.sql(
                    """
                    SELECT name, content->'likelyAnswers'->0->>'text',
                      content->'likelyAnswers'->0->'variants' @> '["Vollmilch"]'
                    FROM majority_questions JOIN majority_packs ON majority_packs.id = pack
                    WHERE majority_questions.id = 'maj-al-0001'
                    """)
                .query(
                    (row, number) -> List.of(row.getString(1), row.getString(2), row.getBoolean(3)))
                .single())
        .containsExactly("Alltag & Zuhause", "Milch", true);
  }

  @Test
  void theQuestionsSwitchedOffForTheContentRuleStayInTheCatalogButAreNeverPicked() {
    assertThat(
            jdbc.sql(
                    "SELECT id, enabled FROM majority_questions"
                        + " WHERE id IN ('maj-mk-0084', 'maj-mk-0144')")
                .query((row, number) -> entry(row.getString(1), row.getBoolean(2)))
                .list())
        .containsExactlyInAnyOrder(entry("maj-mk-0084", false), entry("maj-mk-0144", false));
    assertThat(catalog.pick(Optional.empty(), 586, Set.of()))
        .extracting(MajorityQuestion::id)
        .doesNotContain("maj-mk-0084", "maj-mk-0144");
  }

  @Test
  void aQuestionDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE majority_questions SET enabled = false WHERE id = 'maj-al-0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(
            restarted.sql("SELECT count(*) FROM majority_questions").query(Integer.class).single())
        .isEqualTo(586);
    assertThat(
            restarted
                .sql("SELECT enabled FROM majority_questions WHERE id = 'maj-al-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void allEnabledStartQuestionsAreValid(CapturedOutput log) {
    assertThat(catalog.packs().stream().mapToInt(MajorityPack::selectableQuestions).sum())
        .isEqualTo(584);
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void thePacksOfTheStartQuestionsAreNamedInTheirOrderEachWithItsNumberOfQuestions() {
    assertThat(catalog.packs())
        .containsExactly(
            new MajorityPack("alltag", "Alltag & Zuhause", 147),
            new MajorityPack("essen-feiern", "Essen, Trinken & Feiern", 145),
            new MajorityPack("freizeit-unterwegs", "Freizeit, Sport & Unterwegs", 147),
            new MajorityPack("medien-kindheit", "Medien, Kindheit & Popkultur", 145));
  }

  @Test
  void whenAllQuestionsOfMedienKindheitPopkulturAreDisabledOnlyTheOther3PacksAreNamed() {
    jdbc.sql("UPDATE majority_questions SET enabled = false WHERE pack = 'medien-kindheit'")
        .update();

    assertThat(catalog.packs())
        .extracting(MajorityPack::name)
        .containsExactly(
            "Alltag & Zuhause", "Essen, Trinken & Feiern", "Freizeit, Sport & Unterwegs");
  }

  @Test
  void aQuestionWithoutLikelyAnswersInItsDocumentIsUnreadable(CapturedOutput log) {
    jdbc.sql(
            "UPDATE majority_questions"
                + " SET content = '{\"question\": \"Nenne etwas.\", \"difficulty\": \"leicht\"}'"
                + " WHERE id = 'maj-ef-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new MajorityPack("essen-feiern", "Essen, Trinken & Feiern", 144));
    assertThat(log).contains("Majority question maj-ef-0001 could not be read");
  }

  @Test
  void aQuestionWithANullFormIsUnreadable(CapturedOutput log) {
    jdbc.sql(
            "UPDATE majority_questions"
                + " SET content = jsonb_set(content, '{likelyAnswers,0,variants,0}', 'null')"
                + " WHERE id = 'maj-ef-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new MajorityPack("essen-feiern", "Essen, Trinken & Feiern", 144));
    assertThat(log).contains("Majority question maj-ef-0001 could not be read");
  }

  @Test
  void allPacksAlsoNamesAPackWithoutSelectableQuestionsWith0() {
    jdbc.sql("UPDATE majority_questions SET enabled = false WHERE pack = 'medien-kindheit'")
        .update();

    assertThat(catalog.allPacks())
        .containsExactly(
            new MajorityPack("alltag", "Alltag & Zuhause", 147),
            new MajorityPack("essen-feiern", "Essen, Trinken & Feiern", 145),
            new MajorityPack("freizeit-unterwegs", "Freizeit, Sport & Unterwegs", 147),
            new MajorityPack("medien-kindheit", "Medien, Kindheit & Popkultur", 0));
  }

  @Test
  void aQuestionMadeInvalidIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE majority_questions"
                + " SET content = jsonb_set(content, '{likelyAnswers,0,share}', '99')"
                + " WHERE id = 'maj-al-0001'")
        .update();

    assertThat(catalog.packs()).contains(new MajorityPack("alltag", "Alltag & Zuhause", 146));
    assertThat(questionsInTheDatabase()).isEqualTo(586);
    assertThat(log)
        .contains("maj-al-0001")
        .contains("Die Anteile ergeben zusammen 157, erlaubt sind höchstens 100.");
  }

  @Test
  void anUnreadableQuestionIsNotCountedStaysInTheDatabaseAndIsWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE majority_questions"
                + " SET content = jsonb_set(content, '{likelyAnswers,0,share}', '\"viel\"')"
                + " WHERE id = 'maj-ef-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new MajorityPack("essen-feiern", "Essen, Trinken & Feiern", 144));
    assertThat(questionsInTheDatabase()).isEqualTo(586);
    assertThat(log).contains("Majority question maj-ef-0001 could not be read").contains("viel");
  }

  @Test
  void aDisabledQuestionIsNotAmongAllSelectableQuestionsOfAlltagZuhause() {
    jdbc.sql("UPDATE majority_questions SET enabled = false WHERE id = 'maj-al-0002'").update();

    List<MajorityQuestion> picked = pickAllSelectableOf("alltag");

    assertThat(picked).hasSize(146).allMatch(question -> question.pack().equals("alltag"));
    assertThat(picked).extracting(MajorityQuestion::id).doesNotContain("maj-al-0002");
  }

  @Test
  void aQuestionEnabledAgainIsAgainAmongAllSelectableQuestionsOfItsPack() {
    jdbc.sql("UPDATE majority_questions SET enabled = false WHERE id = 'maj-al-0002'").update();
    jdbc.sql("UPDATE majority_questions SET enabled = true WHERE id = 'maj-al-0002'").update();

    assertThat(pickAllSelectableOf("alltag"))
        .extracting(MajorityQuestion::id)
        .contains("maj-al-0002");
  }

  @Test
  void aQuestionWith4AnswersIsNeverPickedFromTheWholeCatalogButStaysInTheCatalog() {
    jdbc.sql(
            "UPDATE majority_questions"
                + " SET content = jsonb_set(content, '{likelyAnswers}',"
                + " (SELECT jsonb_agg(answer) FROM jsonb_array_elements("
                + "content->'likelyAnswers') WITH ORDINALITY AS answers(answer, position)"
                + " WHERE position <= 4))"
                + " WHERE id = 'maj-al-0002'")
        .update();

    assertThat(catalog.pick(Optional.empty(), 586, Set.of()))
        .hasSize(583)
        .extracting(MajorityQuestion::id)
        .doesNotContain("maj-al-0002");
    assertThat(
            jdbc.sql("SELECT count(*) FROM majority_questions WHERE id = 'maj-al-0002'")
                .query(Integer.class)
                .single())
        .isEqualTo(1);
  }

  @Test
  void askedFor5QuestionsOfAlltagZuhauseWithOnly2SelectableItDeliversThese2And3FromOtherPacks() {
    jdbc.sql(
            "UPDATE majority_questions SET enabled = false"
                + " WHERE pack = 'alltag' AND id NOT IN ('maj-al-0001', 'maj-al-0002')")
        .update();

    List<MajorityQuestion> picked = catalog.pick(Optional.of("alltag"), 5, Set.of());

    assertThat(picked).hasSize(5).extracting(MajorityQuestion::id).doesNotHaveDuplicates();
    assertThat(picked)
        .filteredOn(question -> question.pack().equals("alltag"))
        .extracting(MajorityQuestion::id)
        .containsExactlyInAnyOrder("maj-al-0001", "maj-al-0002");
    assertThat(picked).filteredOn(question -> !question.pack().equals("alltag")).hasSize(3);
  }

  @Test
  void anExcludedQuestionIsNotAmongAllSelectableQuestionsOfAlltagZuhause() {
    List<MajorityQuestion> picked = catalog.pick(Optional.of("alltag"), 147, Set.of("maj-al-0002"));

    assertThat(picked).extracting(MajorityQuestion::id).doesNotContain("maj-al-0002");
  }

  @Test
  void askedFor5QuestionsFromACatalogWith3SelectableItDeliversExactlyThese3EachOnce() {
    jdbc.sql(
            "UPDATE majority_questions SET enabled = false"
                + " WHERE id NOT IN ('maj-al-0001', 'maj-ef-0001', 'maj-mk-0001')")
        .update();

    assertThat(catalog.pick(Optional.empty(), 5, Set.of()))
        .extracting(MajorityQuestion::id)
        .containsExactlyInAnyOrder("maj-al-0001", "maj-ef-0001", "maj-mk-0001");
  }

  @Test
  void whenNoMajorityQuestionIsSelectableNoneIsPicked() {
    jdbc.sql("UPDATE majority_questions SET enabled = false").update();

    assertThat(catalog.pick(Optional.of("alltag"), 5, Set.of())).isEmpty();
  }

  @Test
  void whenAllQuestionsOfAlltagZuhauseButTwoWereAskedThe2NeverAskedArePicked() {
    jdbc.sql(
            """
            INSERT INTO majority_usage (question_id, last_asked_at, times_asked)
            SELECT id, now(), 1 FROM majority_questions
            WHERE pack = 'alltag' AND id NOT IN ('maj-al-0001', 'maj-al-0002')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("alltag"), 2, Set.of()))
        .extracting(MajorityQuestion::id)
        .containsExactlyInAnyOrder("maj-al-0001", "maj-al-0002");
  }

  @Test
  void whenAllQuestionsOfAPackWereAskedTheOneAskedAMonthAgoIsPickedBeforeThoseOfLastWeek() {
    jdbc.sql(
            """
            INSERT INTO majority_usage (question_id, last_asked_at, times_asked)
            SELECT id,
              CASE WHEN id = 'maj-mk-0042' THEN now() - interval '1 month'
                ELSE now() - interval '1 day' END,
              1
            FROM majority_questions WHERE pack = 'medien-kindheit'
            """)
        .update();

    assertThat(catalog.pick(Optional.of("medien-kindheit"), 1, Set.of()))
        .extracting(MajorityQuestion::id)
        .containsExactly("maj-mk-0042");
  }

  @Test
  void aQuestionJustMarkedAsAskedComesLastWhenAllQuestionsOfAlltagZuhauseArePicked() {
    catalog.markAsked("maj-al-0002");

    assertThat(pickAllSelectableOf("alltag"))
        .hasSize(147)
        .last()
        .extracting(MajorityQuestion::id)
        .isEqualTo("maj-al-0002");
  }

  @Test
  void aQuestionMarkedAsAskedTwiceIsStillNotedAsAskedTwiceAtTheSecondTimeAfterARestart() {
    catalog.markAsked("maj-al-0002");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markAsked("maj-al-0002");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresMajorityCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_asked, last_asked_at FROM majority_usage"
                        + " WHERE question_id = 'maj-al-0002'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("alltag"), 147, Set.of()))
        .last()
        .extracting(MajorityQuestion::id)
        .isEqualTo("maj-al-0002");
  }

  @Test
  void markingTheUnknownQuestionMajXx9999AsAskedLeavesTheCatalogUnchanged() {
    catalog.markAsked("maj-xx-9999");

    assertThat(jdbc.sql("SELECT count(*) FROM majority_usage").query(Integer.class).single())
        .isZero();
    assertThat(questionsInTheDatabase()).isEqualTo(586);
  }

  @Test
  void markingAnIdTooLongForTheCatalogAsAskedIsAnError() {
    assertThatThrownBy(() -> catalog.markAsked("m".repeat(17)))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  @Test
  void aPickedQuestionComesWithItsTextDifficultyAndLikelyAnswersWithSharesAndForms() {
    jdbc.sql("UPDATE majority_questions SET enabled = false WHERE id <> 'maj-al-0001'").update();

    MajorityQuestion picked = catalog.pick(Optional.empty(), 1, Set.of()).getFirst();

    assertThat(picked.id()).isEqualTo("maj-al-0001");
    assertThat(picked.pack()).isEqualTo("alltag");
    assertThat(picked.question()).isEqualTo("Nenne etwas, das man im Kühlschrank fast immer hat.");
    assertThat(picked.difficulty()).isEqualTo("mittel");
    assertThat(picked.likelyAnswers())
        .hasSize(7)
        .first()
        .isEqualTo(new LikelyAnswer("Milch", 30, List.of("Milchtüte", "Vollmilch", "H-Milch")));
  }

  private List<MajorityQuestion> pickAllSelectableOf(String pack) {
    int selectable =
        catalog.allPacks().stream()
            .filter(named -> named.id().equals(pack))
            .mapToInt(MajorityPack::selectableQuestions)
            .sum();
    return catalog.pick(Optional.of(pack), selectable, Set.of());
  }

  private int questionsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM majority_questions").query(Integer.class).single();
  }
}

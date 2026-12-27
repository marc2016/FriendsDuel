package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.estimation.EstimationPack;
import de.friendsduel.estimation.EstimationQuestion;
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
class PostgresEstimationCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final int ALL_QUESTIONS = 1052;
  private static final List<String> SWITCHED_OFF =
      List.of(
          "est-de-0052",
          "est-de-0053",
          "est-de-0078",
          "est-de-0084",
          "est-gt-0003",
          "est-gt-0007",
          "est-gt-0008",
          "est-gt-0012",
          "est-gt-0013",
          "est-gt-0087",
          "est-gt-0161",
          "est-gt-0184",
          "est-gt-0185",
          "est-wn-0060",
          "est-wn-0179",
          "est-wn-0180",
          "est-wn-0181");
  private static final int ENABLED_QUESTIONS = ALL_QUESTIONS - SWITCHED_OFF.size();
  private static final int ENABLED_IN_WELT_NATUR = 251;

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresEstimationCatalog catalog =
      new PostgresEstimationCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void
      onTheFirstStartTheCatalogHoldsAllReviewedQuestionsOfThe4PacksEnabledExceptThoseSwitchedOff() {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM estimation_questions WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("deutschland", 267),
            entry("welt-natur", ENABLED_IN_WELT_NATUR),
            entry("alltag-essen", 265),
            entry("geschichte-technik", 252));
    assertThat(questionsInTheDatabase()).isEqualTo(ALL_QUESTIONS);
  }

  @Test
  void theQuestionsSwitchedOffForTheContentRuleStayInTheCatalogButAreNeverPicked() {
    assertThat(
            jdbc.sql("SELECT id FROM estimation_questions WHERE NOT enabled")
                .query(String.class)
                .list())
        .containsExactlyInAnyOrderElementsOf(SWITCHED_OFF);
    assertThat(catalog.pick(Optional.empty(), ALL_QUESTIONS, Set.of()))
        .hasSize(ENABLED_QUESTIONS)
        .extracting(EstimationQuestion::id)
        .doesNotContainAnyElementsOf(SWITCHED_OFF);
  }

  @Test
  void theZugspitzeQuestionBelongsToDeutschlandInZahlenWith2962Meter() {
    jdbc.sql("UPDATE estimation_questions SET enabled = false WHERE id <> 'est-de-0001'").update();

    EstimationQuestion picked = catalog.pick(Optional.empty(), 1, Set.of()).getFirst();

    assertThat(picked)
        .isEqualTo(
            new EstimationQuestion(
                "est-de-0001",
                "deutschland",
                "Wie hoch ist die Zugspitze, Deutschlands höchster Berg, in Metern?",
                2962,
                "Meter",
                "Bundesamt für Kartographie und Geodäsie (BKG)",
                "zeitlos",
                "leicht"));
    assertThat(catalog.allPacks().getFirst().name()).isEqualTo("Deutschland in Zahlen");
  }

  @Test
  void aQuestionDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE estimation_questions SET enabled = false WHERE id = 'est-de-0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(
            restarted
                .sql("SELECT count(*) FROM estimation_questions")
                .query(Integer.class)
                .single())
        .isEqualTo(ALL_QUESTIONS);
    assertThat(
            restarted
                .sql("SELECT enabled FROM estimation_questions WHERE id = 'est-de-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void allEnabledStartQuestionsAreValid(CapturedOutput log) {
    assertThat(catalog.packs().stream().mapToInt(EstimationPack::selectableQuestions).sum())
        .isEqualTo(ENABLED_QUESTIONS);
    assertThat(log).doesNotContain("breaks the rules").doesNotContain("could not be read");
  }

  @Test
  void thePacksOfTheStartQuestionsAreNamedInTheirOrderEachWithItsNumberOfQuestions() {
    assertThat(catalog.packs())
        .containsExactly(
            new EstimationPack("deutschland", "Deutschland in Zahlen", 267),
            new EstimationPack("welt-natur", "Welt & Natur", ENABLED_IN_WELT_NATUR),
            new EstimationPack("alltag-essen", "Alltag, Essen & Konsum", 265),
            new EstimationPack("geschichte-technik", "Geschichte, Technik & Rekorde", 252));
  }

  @Test
  void whenAllQuestionsOfWeltUndNaturAreDisabledOnlyTheOther3PacksAreNamed() {
    jdbc.sql("UPDATE estimation_questions SET enabled = false WHERE pack = 'welt-natur'").update();

    assertThat(catalog.packs())
        .extracting(EstimationPack::name)
        .containsExactly(
            "Deutschland in Zahlen", "Alltag, Essen & Konsum", "Geschichte, Technik & Rekorde");
    assertThat(catalog.allPacks()).contains(new EstimationPack("welt-natur", "Welt & Natur", 0));
  }

  @Test
  void aQuestionWithoutSourceIsNeverPickedButStaysInTheCatalog(CapturedOutput log) {
    jdbc.sql(
            "UPDATE estimation_questions SET content = jsonb_set(content, '{source}', '\"\"')"
                + " WHERE id = 'est-wn-0001'")
        .update();

    assertThat(catalog.pick(Optional.empty(), ALL_QUESTIONS, Set.of()))
        .hasSize(ENABLED_QUESTIONS - 1)
        .extracting(EstimationQuestion::id)
        .doesNotContain("est-wn-0001");
    assertThat(questionsInTheDatabase()).isEqualTo(ALL_QUESTIONS);
    assertThat(log).contains("est-wn-0001").contains("Die Quelle fehlt.");
  }

  @Test
  void aQuestionWithTheRightNumber2Point5IsLeftOut(CapturedOutput log) {
    jdbc.sql(
            "UPDATE estimation_questions SET content = jsonb_set(content, '{answer}', '2.5')"
                + " WHERE id = 'est-wn-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new EstimationPack("welt-natur", "Welt & Natur", ENABLED_IN_WELT_NATUR - 1));
    assertThat(log).contains("est-wn-0001").contains("keine ganze Zahl");
  }

  @Test
  void anUnreadableQuestionIsLeftOutAndWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE estimation_questions SET content = '{\"question\": \"Wie viele?\"}'"
                + " WHERE id = 'est-wn-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new EstimationPack("welt-natur", "Welt & Natur", ENABLED_IN_WELT_NATUR - 1));
    assertThat(log).contains("Estimation question est-wn-0001 could not be read");
  }

  @Test
  void aDisabledQuestionIsNotPickedAndAgainPickedOnceEnabledAgain() {
    jdbc.sql("UPDATE estimation_questions SET enabled = false WHERE id = 'est-wn-0002'").update();
    assertThat(catalog.pick(Optional.of("welt-natur"), ENABLED_IN_WELT_NATUR - 1, Set.of()))
        .hasSize(ENABLED_IN_WELT_NATUR - 1)
        .allMatch(question -> question.pack().equals("welt-natur"))
        .extracting(EstimationQuestion::id)
        .doesNotContain("est-wn-0002");

    jdbc.sql("UPDATE estimation_questions SET enabled = true WHERE id = 'est-wn-0002'").update();

    assertThat(catalog.pick(Optional.of("welt-natur"), ENABLED_IN_WELT_NATUR, Set.of()))
        .extracting(EstimationQuestion::id)
        .contains("est-wn-0002");
  }

  @Test
  void askedFor5QuestionsOfWeltUndNaturWithOnly2SelectableItFillsUpFromOtherPacks() {
    jdbc.sql(
            "UPDATE estimation_questions SET enabled = false"
                + " WHERE pack = 'welt-natur' AND id NOT IN ('est-wn-0001', 'est-wn-0002')")
        .update();

    List<EstimationQuestion> picked = catalog.pick(Optional.of("welt-natur"), 5, Set.of());

    assertThat(picked).hasSize(5).extracting(EstimationQuestion::id).doesNotHaveDuplicates();
    assertThat(picked)
        .filteredOn(question -> question.pack().equals("welt-natur"))
        .extracting(EstimationQuestion::id)
        .containsExactlyInAnyOrder("est-wn-0001", "est-wn-0002");
  }

  @Test
  void anExcludedQuestionIsNotPicked() {
    assertThat(
            catalog.pick(Optional.of("welt-natur"), ENABLED_IN_WELT_NATUR, Set.of("est-wn-0002")))
        .extracting(EstimationQuestion::id)
        .doesNotContain("est-wn-0002");
  }

  @Test
  void askedFor5FromACatalogWith3SelectableItDeliversExactlyThese3() {
    jdbc.sql(
            "UPDATE estimation_questions SET enabled = false"
                + " WHERE id NOT IN ('est-de-0001', 'est-wn-0001', 'est-gt-0001')")
        .update();

    assertThat(catalog.pick(Optional.empty(), 5, Set.of()))
        .extracting(EstimationQuestion::id)
        .containsExactlyInAnyOrder("est-de-0001", "est-wn-0001", "est-gt-0001");
  }

  @Test
  void whenNoQuestionIsSelectableNoneIsPicked() {
    jdbc.sql("UPDATE estimation_questions SET enabled = false").update();

    assertThat(catalog.pick(Optional.of("welt-natur"), 5, Set.of())).isEmpty();
    assertThat(catalog.packs()).isEmpty();
  }

  @Test
  void whenAllButTwoWereAskedThe2NeverAskedArePicked() {
    jdbc.sql(
            """
            INSERT INTO estimation_usage (question_id, last_asked_at, times_asked)
            SELECT id, now(), 1 FROM estimation_questions
            WHERE pack = 'welt-natur' AND id NOT IN ('est-wn-0001', 'est-wn-0002')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("welt-natur"), 2, Set.of()))
        .extracting(EstimationQuestion::id)
        .containsExactlyInAnyOrder("est-wn-0001", "est-wn-0002");
  }

  @Test
  void whenAllWereAskedTheOneAskedAMonthAgoIsPickedFirst() {
    jdbc.sql(
            """
            INSERT INTO estimation_usage (question_id, last_asked_at, times_asked)
            SELECT id,
              CASE WHEN id = 'est-gt-0042' THEN now() - interval '1 month'
                ELSE now() - interval '1 day' END,
              1
            FROM estimation_questions WHERE pack = 'geschichte-technik'
            """)
        .update();

    assertThat(catalog.pick(Optional.of("geschichte-technik"), 1, Set.of()))
        .extracting(EstimationQuestion::id)
        .containsExactly("est-gt-0042");
  }

  @Test
  void aQuestionMarkedAsAskedTwiceComesLastAndStaysNotedAfterARestart() {
    catalog.markAsked("est-wn-0002");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markAsked("est-wn-0002");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresEstimationCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_asked, last_asked_at FROM estimation_usage"
                        + " WHERE question_id = 'est-wn-0002'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("welt-natur"), ENABLED_IN_WELT_NATUR, Set.of()))
        .last()
        .extracting(EstimationQuestion::id)
        .isEqualTo("est-wn-0002");
  }

  @Test
  void markingTheUnknownQuestionEstXx9999AsAskedLeavesTheCatalogUnchanged() {
    catalog.markAsked("est-xx-9999");

    assertThat(jdbc.sql("SELECT count(*) FROM estimation_usage").query(Integer.class).single())
        .isZero();
    assertThat(questionsInTheDatabase()).isEqualTo(ALL_QUESTIONS);
  }

  private int questionsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM estimation_questions").query(Integer.class).single();
  }
}

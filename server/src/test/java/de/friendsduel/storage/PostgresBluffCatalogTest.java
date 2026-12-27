package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.bluff.BluffMatcher;
import de.friendsduel.bluff.BluffPack;
import de.friendsduel.bluff.BluffQuestion;
import de.friendsduel.bluff.BluffQuestionRules;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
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
class PostgresBluffCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final int ALL_QUESTIONS = 659;
  private static final int ENABLED_QUESTIONS = ALL_QUESTIONS;
  private static final int ENABLED_IN_NATUR = 154;

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresBluffCatalog catalog =
      new PostgresBluffCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsAllReviewedQuestionsOfThe4PacksEnabled() {
    assertThat(
            jdbc.sql("SELECT pack, count(*) FROM bluff_questions WHERE enabled GROUP BY pack")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactlyInAnyOrder(
            entry("sprache", 170),
            entry("natur", ENABLED_IN_NATUR),
            entry("geschichte", 175),
            entry("alltag", 160));
    assertThat(questionsInTheDatabase()).isEqualTo(ALL_QUESTIONS);
  }

  @Test
  void thePoempelQuestionBelongsToWoerterUndSpracheWithSaugglockePuempelAndBierkrug() {
    jdbc.sql("UPDATE bluff_questions SET enabled = false WHERE id <> 'bl-sp-0001'").update();

    BluffQuestion picked = catalog.pick(Optional.empty(), 1, Set.of()).getFirst();

    assertThat(picked.id()).isEqualTo("bl-sp-0001");
    assertThat(picked.pack()).isEqualTo("sprache");
    assertThat(picked.answer()).isEqualTo("Saugglocke");
    assertThat(picked.variants()).contains("Pümpel");
    assertThat(picked.decoys().getFirst()).isEqualTo("Bierkrug");
    assertThat(picked.source()).isEqualTo("Duden online");
    assertThat(catalog.allPacks().getFirst().name()).isEqualTo("Wörter & Sprache");
  }

  @Test
  void noDecoyOfAStartQuestionIsNearlyEqualToItsTruthOrOneOfItsForms() {
    for (BluffQuestion question : catalog.pick(Optional.empty(), ALL_QUESTIONS, Set.of())) {
      List<String> rightOnes = new ArrayList<>(question.variants());
      rightOnes.add(question.answer());
      assertThat(question.decoys())
          .noneMatch(decoy -> BluffMatcher.nearlyEqualToAny(decoy, rightOnes));
      assertThat(BluffQuestionRules.violationsOf(question)).isEmpty();
    }
  }

  @Test
  void aQuestionDisabledAfterTheFirstStartStaysDisabledAfterARestart() {
    jdbc.sql("UPDATE bluff_questions SET enabled = false WHERE id = 'bl-sp-0001'").update();

    var restarted = JdbcClient.create(database.migratedDataSource());

    assertThat(restarted.sql("SELECT count(*) FROM bluff_questions").query(Integer.class).single())
        .isEqualTo(ALL_QUESTIONS);
    assertThat(
            restarted
                .sql("SELECT enabled FROM bluff_questions WHERE id = 'bl-sp-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void allEnabledStartQuestionsAreValid(CapturedOutput log) {
    assertThat(catalog.packs().stream().mapToInt(BluffPack::selectableQuestions).sum())
        .isEqualTo(ENABLED_QUESTIONS);
    assertThat(log).doesNotContain("breaks the rules").doesNotContain("could not be read");
  }

  @Test
  void thePacksOfTheStartQuestionsAreNamedInTheirOrderEachWithItsNumberOfQuestions() {
    assertThat(catalog.packs())
        .containsExactly(
            new BluffPack("sprache", "Wörter & Sprache", 170),
            new BluffPack("natur", "Tiere, Pflanzen & Körper", ENABLED_IN_NATUR),
            new BluffPack("geschichte", "Geschichte & Kurioses", 175),
            new BluffPack("alltag", "Alltag, Marken & Kultur", 160));
  }

  @Test
  void whenAllQuestionsOfNaturAreDisabledOnlyTheOther3PacksAreNamed() {
    jdbc.sql("UPDATE bluff_questions SET enabled = false WHERE pack = 'natur'").update();

    assertThat(catalog.packs())
        .extracting(BluffPack::name)
        .containsExactly("Wörter & Sprache", "Geschichte & Kurioses", "Alltag, Marken & Kultur");
    assertThat(catalog.allPacks()).contains(new BluffPack("natur", "Tiere, Pflanzen & Körper", 0));
  }

  @Test
  void aQuestionWithoutSourceIsNeverPickedButStaysInTheCatalog(CapturedOutput log) {
    jdbc.sql(
            "UPDATE bluff_questions SET content = jsonb_set(content, '{source}', '\"\"')"
                + " WHERE id = 'bl-na-0001'")
        .update();

    assertThat(catalog.pick(Optional.empty(), ALL_QUESTIONS, Set.of()))
        .hasSize(ENABLED_QUESTIONS - 1)
        .extracting(BluffQuestion::id)
        .doesNotContain("bl-na-0001");
    assertThat(questionsInTheDatabase()).isEqualTo(ALL_QUESTIONS);
    assertThat(log).contains("bl-na-0001").contains("Die Quelle fehlt.");
  }

  @Test
  void anUnreadableQuestionIsLeftOutAndWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE bluff_questions SET content = '{\"question\": \"Was ist das?\"}'"
                + " WHERE id = 'bl-na-0001'")
        .update();

    assertThat(catalog.packs())
        .contains(new BluffPack("natur", "Tiere, Pflanzen & Körper", ENABLED_IN_NATUR - 1));
    assertThat(log).contains("Bluff question bl-na-0001 could not be read");
  }

  @Test
  void aDisabledQuestionIsNotPickedAndAgainPickedOnceEnabledAgain() {
    jdbc.sql("UPDATE bluff_questions SET enabled = false WHERE id = 'bl-na-0002'").update();
    assertThat(catalog.pick(Optional.of("natur"), ENABLED_IN_NATUR - 1, Set.of()))
        .hasSize(ENABLED_IN_NATUR - 1)
        .allMatch(question -> question.pack().equals("natur"))
        .extracting(BluffQuestion::id)
        .doesNotContain("bl-na-0002");

    jdbc.sql("UPDATE bluff_questions SET enabled = true WHERE id = 'bl-na-0002'").update();

    assertThat(catalog.pick(Optional.of("natur"), ENABLED_IN_NATUR, Set.of()))
        .extracting(BluffQuestion::id)
        .contains("bl-na-0002");
  }

  @Test
  void askedFor5QuestionsOfNaturWithOnly2SelectableItFillsUpFromOtherPacks() {
    jdbc.sql(
            "UPDATE bluff_questions SET enabled = false"
                + " WHERE pack = 'natur' AND id NOT IN ('bl-na-0001', 'bl-na-0002')")
        .update();

    List<BluffQuestion> picked = catalog.pick(Optional.of("natur"), 5, Set.of());

    assertThat(picked).hasSize(5).extracting(BluffQuestion::id).doesNotHaveDuplicates();
    assertThat(picked)
        .filteredOn(question -> question.pack().equals("natur"))
        .extracting(BluffQuestion::id)
        .containsExactlyInAnyOrder("bl-na-0001", "bl-na-0002");
  }

  @Test
  void anExcludedQuestionIsNotPicked() {
    assertThat(catalog.pick(Optional.of("natur"), ENABLED_IN_NATUR, Set.of("bl-na-0002")))
        .extracting(BluffQuestion::id)
        .doesNotContain("bl-na-0002");
  }

  @Test
  void askedFor5FromACatalogWith3SelectableItDeliversExactlyThese3() {
    jdbc.sql(
            "UPDATE bluff_questions SET enabled = false"
                + " WHERE id NOT IN ('bl-sp-0001', 'bl-na-0001', 'bl-ge-0002')")
        .update();

    assertThat(catalog.pick(Optional.empty(), 5, Set.of()))
        .extracting(BluffQuestion::id)
        .containsExactlyInAnyOrder("bl-sp-0001", "bl-na-0001", "bl-ge-0002");
  }

  @Test
  void whenNoQuestionIsSelectableNoneIsPicked() {
    jdbc.sql("UPDATE bluff_questions SET enabled = false").update();

    assertThat(catalog.pick(Optional.of("natur"), 5, Set.of())).isEmpty();
    assertThat(catalog.packs()).isEmpty();
  }

  @Test
  void whenAllButTwoWereAskedThe2NeverAskedArePicked() {
    jdbc.sql(
            """
            INSERT INTO bluff_usage (question_id, last_asked_at, times_asked)
            SELECT id, now(), 1 FROM bluff_questions
            WHERE pack = 'natur' AND id NOT IN ('bl-na-0001', 'bl-na-0002')
            """)
        .update();

    assertThat(catalog.pick(Optional.of("natur"), 2, Set.of()))
        .extracting(BluffQuestion::id)
        .containsExactlyInAnyOrder("bl-na-0001", "bl-na-0002");
  }

  @Test
  void whenAllWereAskedTheOneAskedAMonthAgoIsPickedFirst() {
    jdbc.sql(
            """
            INSERT INTO bluff_usage (question_id, last_asked_at, times_asked)
            SELECT id,
              CASE WHEN id = 'bl-ge-0042' THEN now() - interval '1 month'
                ELSE now() - interval '1 day' END,
              1
            FROM bluff_questions WHERE pack = 'geschichte'
            """)
        .update();

    assertThat(catalog.pick(Optional.of("geschichte"), 1, Set.of()))
        .extracting(BluffQuestion::id)
        .containsExactly("bl-ge-0042");
  }

  @Test
  void aQuestionMarkedAsAskedTwiceComesLastAndStaysNotedAfterARestart() {
    catalog.markAsked("bl-na-0002");
    time.advanceBy(Duration.ofMinutes(10));
    catalog.markAsked("bl-na-0002");
    Instant secondTime = time.instant();

    var restarted = JdbcClient.create(database.migratedDataSource());
    var restartedCatalog = new PostgresBluffCatalog(restarted, JSON, time, new Random(2));

    assertThat(
            restarted
                .sql(
                    "SELECT times_asked, last_asked_at FROM bluff_usage"
                        + " WHERE question_id = 'bl-na-0002'")
                .query((row, number) ->
                    entry(row.getInt(1), row.getObject(2, OffsetDateTime.class).toInstant()))
                .single())
        .isEqualTo(entry(2, secondTime));
    assertThat(restartedCatalog.pick(Optional.of("natur"), ENABLED_IN_NATUR, Set.of()))
        .last()
        .extracting(BluffQuestion::id)
        .isEqualTo("bl-na-0002");
  }

  @Test
  void markingTheUnknownQuestionEstXx9999AsAskedLeavesTheCatalogUnchanged() {
    catalog.markAsked("bl-xx-9999");

    assertThat(jdbc.sql("SELECT count(*) FROM bluff_usage").query(Integer.class).single()).isZero();
    assertThat(questionsInTheDatabase()).isEqualTo(ALL_QUESTIONS);
  }

  private int questionsInTheDatabase() {
    return jdbc.sql("SELECT count(*) FROM bluff_questions").query(Integer.class).single();
  }
}

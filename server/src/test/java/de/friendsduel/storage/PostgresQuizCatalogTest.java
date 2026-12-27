package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.quizcake.QuizQuestion;
import de.friendsduel.quizcake.QuizTopic;
import java.time.Duration;
import java.util.HashSet;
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
class PostgresQuizCatalogTest {

  private static final int STARGATE = 94;

  private final JdbcClient jdbc =
      JdbcClient.create(TestDatabase.createFresh().migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresQuizCatalog catalog =
      new PostgresQuizCatalog(jdbc, JsonMapper.builder().build(), time, new Random(1));

  @Test
  void theCatalogStartsWith1092ValidQuestionsInSeventeenTopics(CapturedOutput log) {
    List<QuizTopic> topics = catalog.topics();

    assertThat(topics)
        .hasSize(17)
        .startsWith(
            new QuizTopic("star-trek", "Star Trek", 93),
            new QuizTopic("star-wars", "Star Wars", 90),
            new QuizTopic("stargate", "Stargate", STARGATE),
            new QuizTopic("technik", "Technik & Computer", 87));
    assertThat(topics.stream().mapToInt(QuizTopic::selectableQuestions).sum()).isEqualTo(1092);
    assertThat(log).doesNotContain("breaks the rules").doesNotContain("could not be read");
  }

  @Test
  void aQuestionComesFromTheTopicWithTheWishedDifficultyAndNotTwice() {
    Set<String> asked = new HashSet<>();
    for (int number = 0; number < 20; number++) {
      QuizQuestion question = catalog.pick("stargate", Optional.of("schwer"), asked).orElseThrow();
      assertThat(question.topic()).isEqualTo("stargate");
      assertThat(question.difficulty()).isEqualTo("schwer");
      assertThat(asked.add(question.id())).isTrue();
    }
  }

  @Test
  void theOnlyQuestionNeverAskedComesFirst() {
    jdbc.sql(
            """
            INSERT INTO quiz_usage (question_id, last_asked_at, times_asked)
            SELECT id, now(), 1 FROM quiz_questions WHERE id <> 'quiz-sg-0042'
            """)
        .update();

    assertThat(catalog.pick("stargate", Optional.empty(), Set.of()).orElseThrow().id())
        .isEqualTo("quiz-sg-0042");
  }

  @Test
  void askingAQuestionIsCountedAndAnUnknownOneIsIgnored() {
    catalog.markAsked("quiz-sg-0001");
    time.advanceBy(Duration.ofMinutes(5));
    catalog.markAsked("quiz-sg-0001");
    catalog.markAsked("quiz-xx-9999");

    assertThat(jdbc.sql("SELECT times_asked FROM quiz_usage").query(Integer.class).list())
        .containsExactly(2);
  }

  @Test
  void switchedOffBrokenAndUnreadableQuestionsAreLeftOut(CapturedOutput log) {
    jdbc.sql("UPDATE quiz_questions SET enabled = false WHERE id = 'quiz-sg-0001'").update();
    jdbc.sql(
            "UPDATE quiz_questions SET content = jsonb_set(content, '{answer}', '\"\"')"
                + " WHERE id = 'quiz-sg-0002'")
        .update();
    jdbc.sql(
            "UPDATE quiz_questions SET content = '{\"question\": \"x\"}' WHERE id = 'quiz-sg-0003'")
        .update();

    assertThat(catalog.topics()).contains(new QuizTopic("stargate", "Stargate", STARGATE - 3));
    assertThat(log)
        .contains("Quiz question quiz-sg-0002 is left out")
        .contains("Quiz question quiz-sg-0003 could not be read");
  }

  @Test
  void aTopicWithoutQuestionsGivesNone() {
    jdbc.sql("UPDATE quiz_questions SET enabled = false WHERE topic = 'sport'").update();

    assertThat(catalog.topics()).contains(new QuizTopic("sport", "Sport", 0));
    assertThat(catalog.pick("sport", Optional.empty(), Set.of())).isEmpty();
  }
}

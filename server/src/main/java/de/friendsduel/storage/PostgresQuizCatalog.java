package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.quizcake.QuizCatalog;
import de.friendsduel.quizcake.QuizQuestion;
import de.friendsduel.quizcake.QuizQuestionRules;
import de.friendsduel.quizcake.QuizTopic;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresQuizCatalog implements QuizCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresQuizCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<QuizTopic>> topicsKept;
  private final Map<StoredQuestion, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresQuizCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresQuizCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresQuizCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random, Duration kept) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.random = random;
    this.topicsKept = new KeptForAWhile<>(this::readTopics, kept);
  }

  @Override
  public String game() {
    return "quizCake";
  }

  @Override
  public List<String> violationsOf(String id, String topic, String content) {
    return readable(id, topic, content).map(QuizQuestionRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<QuizTopic> topics() {
    return topicsKept.value();
  }

  private List<QuizTopic> readTopics() {
    Map<String, Long> selectableByTopic =
        jdbc
            .sql(
                """
                SELECT id, topic, content::text AS content, md5(content::text) AS content_hash
                FROM quiz_questions
                WHERE enabled
                """)
            .query((row, number) ->
                new SelectableTopic(
                    row.getString("topic"),
                    isSelectable(
                        new StoredQuestion(
                            row.getString("id"),
                            row.getString("topic"),
                            row.getString("content_hash")),
                        row.getString("content"))))
            .list()
            .stream()
            .filter(SelectableTopic::selectable)
            .collect(Collectors.groupingBy(SelectableTopic::topic, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM quiz_topics ORDER BY position")
        .query((row, number) ->
            new QuizTopic(
                row.getString("id"),
                row.getString("name"),
                selectableByTopic.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public Optional<QuizQuestion> pick(
      String topic, Optional<String> difficulty, Set<String> excluded) {
    List<Candidate<QuizQuestion>> candidates = selectableCandidates(topic);
    return first(candidates, difficulty, excluded)
        .or(() -> first(candidates, difficulty, Set.of()));
  }

  private Optional<QuizQuestion> first(
      List<Candidate<QuizQuestion>> candidates, Optional<String> difficulty, Set<String> excluded) {
    return QuestionSelection.pick(candidates, difficulty, 1, excluded, random).stream().findFirst();
  }

  @Override
  public void markAsked(String questionId) {
    try {
      jdbc.sql(
              """
              INSERT INTO quiz_usage (question_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (question_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = quiz_usage.times_asked + 1
              """)
          .params(questionId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Quiz question {} is not in the catalog, nothing to mark", questionId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  /** The questions of the topic, grouped by their difficulty. */
  private List<Candidate<QuizQuestion>> selectableCandidates(String topic) {
    return jdbc
        .sql(
            """
            SELECT id, content::text AS content, last_asked_at
            FROM quiz_questions LEFT JOIN quiz_usage ON question_id = id
            WHERE enabled AND topic = ?
            """)
        .param(topic)
        .query((row, number) -> {
          Optional<Instant> lastAskedAt =
              Optional.ofNullable(row.getObject("last_asked_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), topic, row.getString("content"))
              .map(question ->
                  new Candidate<>(question, question.id(), question.difficulty(), lastAskedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // The topics are read again and again, so a question is checked only once for each version of it.
  private boolean isSelectable(StoredQuestion stored, String content) {
    return selectableByVersion.computeIfAbsent(
        stored,
        version ->
            readable(version.id(), version.topic(), content)
                .filter(PostgresQuizCatalog::isValid)
                .isPresent());
  }

  private Optional<QuizQuestion> readable(String id, String topic, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new QuizQuestion(
              id, topic, read.question(), read.answer(), read.wrong(), read.difficulty()));
    } catch (DatabindException unreadable) {
      LOG.warn("Quiz question {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(QuizQuestion question) {
    List<String> violations = QuizQuestionRules.violationsOf(question);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Quiz question {} is left out because it breaks the rules: {}",
          question.id(),
          violations);
    }
    return violations.isEmpty();
  }

  private record Content(String question, String answer, List<String> wrong, String difficulty) {}

  private record StoredQuestion(String id, String topic, String contentHash) {}

  private record SelectableTopic(String topic, boolean selectable) {}
}

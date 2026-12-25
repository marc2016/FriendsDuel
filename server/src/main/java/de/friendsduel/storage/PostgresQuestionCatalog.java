package de.friendsduel.storage;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.catalog.QuestionCatalog;
import de.friendsduel.catalog.QuestionRules;
import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresQuestionCatalog implements QuestionCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresQuestionCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;

  @Autowired
  PostgresQuestionCatalog(JdbcClient jdbc, JsonMapper json, Clock clock) {
    this(jdbc, json, clock, new Random());
  }

  PostgresQuestionCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.random = random;
  }

  @Override
  public String game() {
    return "surveyBoard";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(QuestionRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<CatalogCategory> categories() {
    Map<String, Long> selectableByCategory =
        selectableCandidates().stream()
            .map(Candidate::question)
            .collect(Collectors.groupingBy(CatalogQuestion::category, Collectors.counting()));
    return jdbc
        .sql("SELECT id, name FROM categories ORDER BY position")
        .query((row, number) ->
            new CatalogCategory(
                row.getString("id"),
                row.getString("name"),
                selectableByCategory.getOrDefault(row.getString("id"), 0L).intValue()))
        .list()
        .stream()
        .filter(category -> category.selectableQuestions() > 0)
        .toList();
  }

  @Override
  public List<CatalogQuestion> pick(Optional<String> category, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), category, count, excluded, random);
  }

  @Override
  public void markAsked(String questionId) {
    try {
      jdbc.sql(
              """
              INSERT INTO question_usage (question_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (question_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = question_usage.times_asked + 1
              """)
          .params(questionId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Question {} is not in the catalog, nothing to mark", questionId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<CatalogQuestion>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, category, content::text AS content, last_asked_at
            FROM questions LEFT JOIN question_usage ON question_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastAskedAt =
              Optional.ofNullable(row.getObject("last_asked_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("category"), row.getString("content"))
              .map(question ->
                  new Candidate<>(question, question.id(), question.category(), lastAskedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  private Optional<CatalogQuestion> readable(String id, String category, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(new CatalogQuestion(id, category, read.question(), read.answers()));
    } catch (DatabindException unreadable) {
      LOG.warn("Question {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(CatalogQuestion question) {
    List<String> violations = QuestionRules.violationsOf(question);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Question {} is left out because it breaks the rules: {}", question.id(), violations);
    }
    return violations.isEmpty();
  }

  private record Content(String question, List<CatalogAnswer> answers) {}
}

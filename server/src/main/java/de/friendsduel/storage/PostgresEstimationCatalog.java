package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.estimation.EstimationCatalog;
import de.friendsduel.estimation.EstimationPack;
import de.friendsduel.estimation.EstimationQuestion;
import de.friendsduel.estimation.EstimationQuestionRules;
import java.math.BigDecimal;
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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresEstimationCatalog implements EstimationCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresEstimationCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<EstimationPack>> packsKept;
  private final Map<StoredQuestion, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresEstimationCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresEstimationCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresEstimationCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random, Duration kept) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.random = random;
    this.packsKept = new KeptForAWhile<>(this::readPacks, kept);
  }

  @Override
  public String game() {
    return "estimationDuel";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    JsonNode answer = json.readTree(content).path("answer");
    if (answer.isNumber()) {
      List<String> violations = EstimationQuestionRules.violationsOfAnswer(answer.decimalValue());
      if (!violations.isEmpty()) {
        return violations;
      }
    }
    return readable(id, pack, content)
        .map(EstimationQuestionRules::violationsOf)
        .orElse(UNREADABLE);
  }

  @Override
  public List<EstimationPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableQuestions() > 0).toList();
  }

  @Override
  public List<EstimationPack> allPacks() {
    return packsKept.value();
  }

  private List<EstimationPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM estimation_questions
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredQuestion(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredQuestion::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM estimation_packs ORDER BY position")
        .query((row, number) ->
            new EstimationPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<EstimationQuestion> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markAsked(String questionId) {
    try {
      jdbc.sql(
              """
              INSERT INTO estimation_usage (question_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (question_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = estimation_usage.times_asked + 1
              """)
          .params(questionId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Estimation question {} is not in the catalog, nothing to mark", questionId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<EstimationQuestion>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_asked_at
            FROM estimation_questions LEFT JOIN estimation_usage ON question_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastAskedAt =
              Optional.ofNullable(row.getObject("last_asked_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(question ->
                  new Candidate<>(question, question.id(), question.pack(), lastAskedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a question's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredQuestion stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredQuestion stored) {
    return jdbc.sql("SELECT content::text AS content FROM estimation_questions WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresEstimationCatalog::isValid)
        .isPresent();
  }

  private Optional<EstimationQuestion> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      List<String> violations = EstimationQuestionRules.violationsOfAnswer(read.answer());
      if (!violations.isEmpty()) {
        LOG.warn(
            "Estimation question {} is left out because it breaks the rules: {}", id, violations);
        return Optional.empty();
      }
      return Optional.of(
          new EstimationQuestion(
              id,
              pack,
              read.question(),
              read.answer().longValueExact(),
              read.unit(),
              read.source(),
              read.asOf(),
              read.difficulty()));
    } catch (DatabindException unreadable) {
      LOG.warn("Estimation question {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(EstimationQuestion question) {
    List<String> violations = EstimationQuestionRules.violationsOf(question);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Estimation question {} is left out because it breaks the rules: {}",
          question.id(),
          violations);
    }
    return violations.isEmpty();
  }

  private record Content(
      String question,
      BigDecimal answer,
      String unit,
      String source,
      String asOf,
      String difficulty) {}

  private record StoredQuestion(String id, String pack, String contentHash) {}
}
